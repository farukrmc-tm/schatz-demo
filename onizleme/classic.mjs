import {Practice} from './practice.mjs';
import {buildQuestion, shuffle} from './vendor/studydeck.mjs';
import {recordPractice, Rating, percent} from './model.mjs';
import {esc, modes, iconButton, saveButton, progress} from './ui.mjs';
import {articleText} from './german.mjs';
import {icon} from './icons.mjs';

export const formats = {
  match:['İkili eşleştirme','Süreli oyun'],
  test:['4 seçenekli test','Karma test'],
  cards:['Klasik kartlar','Dört puanlı tur']
};
const ratings=['Tekrar et','Kararsızım','Biliyorum'];

// As in the original game, every slot moves after a correct pair.
// A bounded rotation fallback also handles an unlucky sequence of shuffles.
export function shuffleMatchColumns(left,right) {
  function moved(items,other=[]) {
    if (items.length<2) return items.slice();
    const valid=order=>order.every((id,i)=>id!==items[i]) &&
      (items.length<3 || order.some((id,i)=>id!==other[i]));
    for (let i=0;i<32;i++) {
      const order=shuffle(items);
      if (valid(order)) return order;
    }
    for (let offset=1;offset<items.length;offset++) {
      const order=items.slice(offset).concat(items.slice(0,offset));
      if (valid(order)) return order;
    }
  }
  const next=moved(left);
  return {left:next,right:moved(right,next)};
}

const labelKey=s=>s.normalize('NFC').toLocaleLowerCase('de').replace(/\s+/g,' ').trim();
export function pairPool(words) {
  return words.map(w=>({id:w.id,de:labelKey(w.term),tr:labelKey(w.tr)}));
}
export function canPair(words) {
  const pool=pairPool(words);
  return new Set(pool.map(w=>w.de)).size>1 && new Set(pool.map(w=>w.tr)).size>1;
}
export function pickPair(pool,active,counts,previous) {
  const used=pool.filter(w=>active.includes(w.id));
  const free=pool.filter(w=>!used.some(v=>v.de===w.de || v.tr===w.tr));
  const candidates=free.length>1?free.filter(w=>w.id!==previous):free;
  if (!candidates.length) return null;
  const least=Math.min(...candidates.map(w=>counts[w.id]||0));
  const choices=candidates.filter(w=>(counts[w.id]||0)===least);
  return choices[Math.floor(Math.random()*choices.length)].id;
}
export function makeColumns(pool,counts) {
  const left=[];
  while (left.length<5) {
    const id=pickPair(pool,left,counts);
    if (!id) {
      // A card such as A/X can block both A/Y and B/X on a tiny custom list.
      if (left.length===1) {
        const first=pool.find(w=>w.id===left[0]);
        const other=pool.find(w=>w.de!==first.de);
        const alternative=pool.find(w=>w.tr!==first.tr);
        if (other && alternative) left.splice(0,1,other.id,alternative.id);
      }
      break;
    }
    left.push(id);
  }
  const right=shuffle(left);
  if (right.length>1 && right.every((id,i)=>id===left[i])) right.push(right.shift());
  return {left,right};
}
export function replacePair(pool,board,counts,previous) {
  const active=board.left.filter(id=>id!==previous);
  const next=pickPair(pool,active,counts,previous);
  const swap=ids=>ids.map(id=>id===previous?next:id);
  return shuffleMatchColumns(swap(board.left),swap(board.right));
}

// Card ratings affect test frequency: repeat four times, unsure twice.
export function reviewQueue(words,ratings,previous) {
  const pending=shuffle(words.flatMap(({id})=>Array(({1:4,2:2})[ratings[id]]||1).fill(id)));
  const order=[];
  while (pending.length) {
    let i=pending.length-1;
    while (i>0 && pending[i]===previous) i--;
    previous=pending[i];
    pending[i]=pending.at(-1);
    pending.pop();
    order.push(previous);
  }
  return order;
}

export function fourChoices(word,choices,course,reversed) {
  return buildQuestion('mc',word,choices,reversed);
}

export function savedMatch(course,stats) {
  const s=stats.classicMatch;
  if (!s || !Array.isArray(s.ids) || s.ids.length<2 || s.ids.length>course.words.length ||
      !s.ids.every(id=>course.byId.get(id)?.tr) || !Number.isSafeInteger(s.good) ||
      !Number.isSafeInteger(s.wrong) || !Array.isArray(s.missed) || !Array.isArray(s.left) || !Array.isArray(s.right) ||
      s.left.length!==s.right.length || s.left.length<2 || s.left.length>5 ||
      !s.left.every(id=>s.ids.includes(id)&&s.right.includes(id))) return null;
  return s;
}

export class Classic extends Practice {
  start() {
    this.stop();
    this.mode=this.originalMode;
    this.done=this.answered=this.flipped=this.locked=false;
    this.deck=this.source;
    this.index=this.good=this.wrong=0;
    this.missed=new Set();
    this.selected=null;
    this.stats.ratings??={};
    if (this.mode==='match') {
      this.pool=pairPool(this.source);
      this.stats.matchCounts??={};
      if (this.resume) {
        const {good,wrong,left,right,missed}=this.resume;
        this.good=good;
        this.wrong=wrong;
        this.missed=new Set(missed);
        this.board={left,right};
        this.resume=null;
      } else this.board=makeColumns(this.pool,this.stats.matchCounts);
    }
    if (this.mode==='test') {
      this.pending=[];
      this.nextQuestion();
    } else this.render();
  }
  get timed() {return false;}
  get question() {return this.current;}
  remember() {
    this.stats.classicMatch={
      name:this.name,scope:this.scope,ids:this.source.map(w=>w.id),
      good:this.good,wrong:this.wrong,missed:[...this.missed],...this.board
    };
  }
  score(id,correct) {
    if (correct) this.good++;
    else {this.wrong++;this.missed.add(id);}
    recordPractice(this.stats,id,correct?Rating.Good:Rating.Again,this.mode);
    if (this.mode==='match') this.remember();
    this.save();
  }
  render() {
    this.stop();
    const cards=this.mode==='cards', match=this.mode==='match';
    const content=this.done?this.summary():cards?this.cards():match?this.pairs():this.quiz();
    const status=match?'':`Soru ${this.good+this.wrong+(this.answered?0:1)}`;
    this.host.innerHTML=`<main class="practice classic ${this.mode} ${this.done?'finished':''}">
      <header class="play-top">
        ${iconButton('exit','close','Çalışmadan çık')}
        ${cards&&!this.done?`<strong>${this.index+1} / ${this.total}</strong>${saveButton(this.word.id,this.stats)}`:
          `<h1>${modes[this.mode]}</h1>${this.done?'':'<button class="link" data-a="finish">Bitir</button>'}`}
      </header>
      ${this.done?'':cards?progress(this.index,this.total):`<div class="classic-score">
        ${status?`<span>${status}</span>`:''}<span class="hits">${this.good} doğru</span><span class="errors">${this.wrong} hata</span>
      </div>`}
      <div id="round">${content}</div>
    </main>`;
  }
  pairs() {
    const col=(key,lang,label)=>`<section class="pair-column" aria-label="${label}">
      <h2>${label}</h2>
      ${this.board[key].map((id,i)=>{
        const w=this.course.byId.get(id);
        const text=lang==='de'?w.term:w.tr;
        return `<button class="tile ${text.length>60?'very-long':text.length>30?'long':''}" lang="${lang}"
          data-a="pair" data-id="${key}-${i}" aria-pressed="false">${lang==='de'?articleText(w):esc(text)}</button>`;
      }).join('')}
    </section>`;
    return `<p class="instruction sr-only" role="status">Bir kelimeye ve diğer sütundaki karşılığına dokun.</p>
      <div class="pair-board" style="--pairs:${this.board.left.length}">${col('left','de','Almanca')}${col('right','tr','Türkçe')}</div>
      <p class="pair-feedback" role="status"></p>
      <button class="link save-round" data-a="exit">${icon('pause',16)} Ara ver</button>`;
  }
  pair(slot) {
    const [side,i]=slot.split('-');
    const id=this.board[side]?.[i];
    if (!id) return;
    const button=this.host.querySelector(`[data-id="${slot}"]`);
    const prev=this.selected;
    const feedback=this.host.querySelector('.pair-feedback');
    feedback.textContent='';
    const tip=this.host.querySelector('.instruction');
    tip.textContent='Bir kelimeye ve diğer sütundaki karşılığına dokun.';
    if (prev) prev.button.setAttribute('aria-pressed','false');
    this.selected=null;
    if (!prev || prev.side===side) {
      if (prev?.id!==id) {
        button.setAttribute('aria-pressed','true');
        this.selected={side,id,button};
        tip.textContent=side==='left'?'Sağdan Türkçe karşılığını seç.':'Soldan Almanca karşılığını seç.';
      }
      return;
    }
    this.locked=true;
    const correct=prev.id===id;
    const keyboard=document.activeElement===button && button.matches(':focus-visible');
    for (const b of [prev.button,button]) b.classList.add(correct?'matched':'wrong');
    if (correct) {
      const counts=this.stats.matchCounts;
      counts[id]=(counts[id]||0)+1;
      this.board=replacePair(this.pool,this.board,counts,id);
    }
    this.score(prev.id,correct);
    this.host.querySelector('.hits').textContent=this.good+' doğru';
    this.host.querySelector('.errors').textContent=this.wrong+' hata';
    feedback.className='pair-feedback '+(correct?'hits':'errors');
    const left=this.course.byId.get(side==='left'?id:prev.id);
    feedback.innerHTML=correct?icon('check',18)+' Doğru':icon('close',18)+` <span lang="de">${articleText(left)}</span> · ${esc(left.tr)}`;
    this.delay=setTimeout(()=>{
      this.locked=false;
      if (correct) {
        this.render();
        if (keyboard) this.host.querySelector(`[data-id="${slot}"]`)?.focus({preventScroll:true});
      } else {
        for (const b of [prev.button,button]) b.classList.remove('wrong');
      }
    },correct?380:570);
  }
  nextQuestion() {
    if (!this.pending.length) this.pending=reviewQueue(this.source,this.stats.ratings,this.current?.id);
    const id=this.pending.shift();
    const word=this.choices.find(w=>w.id===id);
    this.current=fourChoices(word,this.choices,this.course,this.reverse);
    this.answered=false;
    this.render();
    window.scrollTo(0,0);
  }
  quiz() {
    const q=this.current;
    return `<section class="panel prompt">
        <strong lang="${this.reverse?'tr':'de'}" class="${q.prompt.length>60?'very-long':q.prompt.length>32?'long':''}">${this.reverse?esc(q.prompt):articleText(this.course.byId.get(q.id))}</strong>
        ${this.canReverse!==false?iconButton('direction','repeat','Soru yönünü değiştir'):''}
      </section>
      <div class="options mc">${q.options.map((o,i)=>`<button data-a="answer" data-id="${i}">
        <kbd>${i+1}</kbd><span lang="${this.reverse?'de':'tr'}">${this.optionText(o.text)}</span></button>`).join('')}</div>
      <div role="status" class="response"></div>`;
  }
  answer(index) {
    const q=this.current;
    if (this.answered || !q.options[index]) return;
    this.answered=true;
    const correct=q.options[index].correct;
    this.score(q.id,correct);
    this.host.querySelectorAll('[data-a="answer"]').forEach((b,i)=>{
      b.disabled=true;
      if (q.options[i].correct || i===index) {
        const hit=q.options[i].correct;
        b.classList.add(hit?'correct':'wrong');
        b.insertAdjacentHTML('beforeend',icon(hit?'check':'close',18)+`<span class="sr-only">${hit?'Doğru cevap':'Yanlış cevap'}</span>`);
      }
    });
    this.host.querySelector('.hits').textContent=this.good+' doğru';
    this.host.querySelector('.errors').textContent=this.wrong+' hata';
    const feedback=this.host.querySelector('.response');
    feedback.classList.add(correct?'yes':'no');
    if (correct) {
      feedback.textContent='Doğru';
      this.delay=setTimeout(()=>this.nextQuestion(),650);
    } else {
      const later=this.pending.indexOf(q.id);
      if(later>=0) this.pending.splice(later,1);
      this.pending.splice(2,0,q.id);
      feedback.innerHTML=`<div><b>Doğru cevap</b><p>${this.optionText(q.correctText)}</p></div>
        <button class="primary small" data-a="next">Sonraki soru ${icon('right',16)}</button>`;
      feedback.querySelector('button').focus({preventScroll:true});
      feedback.scrollIntoView?.({block:'nearest'});
    }
  }
  cards() {
    const rating=this.stats.ratings[this.word.id];
    return `${this.flashFace()}
      ${this.flipped?`<div class="judge"><div class="ratings classic-ratings">
        ${ratings.map((label,i)=>`<button data-a="grade" data-id="${i+1}" class="grade-${i+1}" aria-pressed="${rating===i+1}">${label}</button>`).join('')}
      </div></div>`:this.reveal()}
      <div class="card-nav">
        <button class="link" data-a="prev" ${this.index===0?'disabled':''}>${icon('left',17)} Önceki</button>
        <button class="link" data-a="next">${this.index===this.total-1?'Turu bitir':'Sonraki'} ${icon('right',17)}</button>
      </div>`;
  }
  cardAction(action,id) {
    if (action==='flip') {this.flipped=!this.flipped;this.render();return;}
    if (action==='prev' && this.index) this.index--;
    else if (action==='next' || (action==='grade' && this.flipped && ratings[Number(id)-1])) {
      if (action==='grade') {
        this.stats.ratings[this.word.id]=Number(id);
        recordPractice(this.stats,this.word.id,Number(id),'cards');
        this.save();
      }
      this.index++;
      if (this.index===this.total) this.done=true;
    } else return;
    this.flipped=false;
    this.render();
    window.scrollTo(0,0);
  }
  summary() {
    const cards=this.mode==='cards';
    const total=this.good+this.wrong;
    const remaining=cards?this.deck.filter(w=>this.stats.ratings[w.id]!==3).length:this.missed.size;
    return `<section class="panel summary">
      <h2>${cards?'Kart turu tamamlandı':this.mode==='match'?'Eşleştirme sonucu':'Test sonucu'}</h2>
      <strong class="result">${cards?this.total-remaining+' / '+this.total:'%'+percent(this.good,total)}</strong>
      <p>${cards?remaining?'Bildiğin kartlar':'Tüm kartlar tamamlandı':this.good+' doğru · '+this.wrong+' hata'}</p>
      ${remaining?`<button class="primary" data-a="missed">${cards?'Kalanları çalış':'Hatalarımı çalış'} (${remaining}) ${icon('right',18)}</button>`:''}
      <button class="${remaining?'secondary':'primary'}" data-a="restart">${icon('repeat',17)} Yeniden başla</button>
      <button class="link" data-a="exit">Çalışmayı bitir</button>
    </section>`;
  }
  act(action,id) {
    if (action==='exit') {
      this.stop();
      if (!this.done && this.mode==='match' && (this.good||this.wrong)) {this.remember();this.save();}
      this.exit();
      return;
    }
    if (this.done) {
      if (action==='restart') this.start();
      if (action==='missed') {
        const source=this.deck.filter(w=>this.mode==='cards'?this.stats.ratings[w.id]!==3:this.missed.has(w.id));
        if (source.length) {
          this.source=source;
          this.originalMode='cards';
          this.start();
        }
      }
      return;
    }
    if (action==='finish') {
      this.stop();
      if (this.mode==='match' && (this.good||this.wrong)) {delete this.stats.classicMatch;this.save();}
      if (!this.good && !this.wrong) return this.exit();
      this.done=true;
      this.render();
      window.scrollTo(0,0);
      return;
    }
    if (this.locked) return;
    if (this.mode==='cards') this.cardAction(action,id);
    else if (this.mode==='match') {
      if (action==='pair') this.pair(id);
    } else if (action==='answer') this.answer(Number(id));
    else if (action==='next' && this.answered) this.nextQuestion();
    else if (action==='direction' && this.canReverse!==false) {
      this.reverse=!this.reverse;
      this.onDirection?.(this.reverse);
      this.nextQuestion();
    }
  }
}
