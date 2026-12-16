import {landscape} from './scenery.mjs';
import {dailyRail,reward,clearReward,showReward} from './journey.mjs';
import {grades,preview,sides,queue,recordPractice,day} from './model.mjs';
import {assess,undo} from './learning.mjs';
import {exercises,checkText} from './vocab.mjs';
import {shuffle} from './vendor/studydeck.mjs';
import {articleText,article,notes} from './german.mjs';
import {icon} from './icons.mjs';
import {esc,progress,saveButton,iconButton,formatDue} from './ui.mjs';

const header=(done,total,id,stats,rail)=>`<header class="play-top">
  ${iconButton('exit','close','Çalışmadan çık')}<strong>${Math.min(total,done+1)} / ${total}</strong>${saveButton(id,stats)}
</header>${rail??progress(done,total)}`;
const meanings=['Hatırlamadım','Zor hatırladım','Doğru bildim','Hemen bildim'];
const finishButton='<button data-a="exit" class="primary wide">Çalışmaya dön</button>';
export class Daily {
  constructor(options) {
    Object.assign(this,options);
    this.mode='cards';
    this.render();
  }
  stop() {this.closed=true;clearReward();}
  render(from) {
    if(this.closed) return;
    const {course,stats}=this;
    const s=stats.session;
    const previous=stats.undo;
    const undoButton=previous?`<button class="link undo" data-a="undo">${icon('repeat',17)} Son puanı geri al</button>`:'';
    if (!s) {
      this.done=true;
      const {daily,upcoming,today}=queue(course,stats);
      const arrival=landscape(course.id,today,stats.goal);
      const message=daily.length?'Çalışabileceğin '+daily.length+' kart var.':upcoming.length?
        'Sonraki tekrar '+formatDue(stats.cards[upcoming[0].key]):'Bugünün çalışması tamam.';
      this.host.innerHTML=`<main class="practice finished"><section class="panel empty">
        <div class="tour-finish ${arrival.classes}">${arrival.svg}</div>
        <h1>${today>=stats.goal?'Günlük hedef tamamlandı':'Tur tamamlandı'}</h1><p>Bugün ${today} farklı kelime çalıştın.<br>${message}</p>
        ${finishButton}${undoButton}<p role="alert"></p></section></main>`;
      return;
    }
    this.done=false;
    const {id,key,skill}=s.items[0];
    const w=course.byId.get(id), [front,back]=sides(w,skill);
    const lang=skill==='tr'?'tr':'de';
    const today=stats.history[day()]?.unique||0;
    const question=skill==='article'?'Artikeli ne?':skill==='plural'?'Çoğulu ne?':'';
    const solution=skill==='tr'?articleText(w):skill==='article'?article(back):esc(back);
    this.host.innerHTML=`<main class="practice planned">
      ${header(s.completed,s.completed+s.items.length,id,stats,dailyRail(today,stats.goal,from))}
      <section class="panel recall">
        ${question?`<span class="eyebrow">${question}</span>`:''}
        <h2 lang="${lang}" tabindex="-1"><span class="card-word">${skill==='de'?articleText(w):esc(front)}</span></h2>
        ${this.flipped?`<div class="solution" role="status">
          <strong lang="${skill==='de'?'tr':'de'}">${solution}</strong>
          ${w.grammar?`<small>${esc(w.grammar)}</small>`:''}
          ${notes(w,{plural:skill!=='plural'})}
        </div>`:''}
      </section>
      <div class="daily-actions">
        ${this.flipped?`<div class="ratings">${preview(stats,key).map(({grade,label,wait})=>
          `<button data-a="grade" data-id="${grade}" class="grade-${grade}" title="${meanings[grade-1]}">${label}<small>${wait}</small></button>`).join('')}</div>`:
          `<button class="primary wide" data-a="flip">Cevabı göster</button>`}
        <p role="alert"></p>${undoButton}
      </div></main>`;
    if(!this.flipped) this.host.querySelector('h2').focus({preventScroll:true});
  }
  async act(a,id) {
    if(this.busy || this.closed) return;
    if(a==='exit') return this.exit();
    if(a==='flip' && !this.done && !this.flipped) {
      clearReward();
      this.flipped=true;
      this.render();
      this.host.querySelector('.ratings button')?.focus({preventScroll:true});
      return;
    }
    if(a!=='undo' && !(a==='grade' && this.flipped && grades[Number(id)-1])) return;
    this.busy=true;
    try {
      const {next,event}=a==='undo'?undo(this.course,this.stats):
        assess(this.course,this.stats,this.stats.session.presentation,+id);
      const from=this.stats.history[event.date]?.unique||0;
      const milestone=reward(this.course,this.stats,next,event);
      await this.commit(next,undefined,event);
      this.flipped=false;
      if(!this.closed) {
        this.render(from);
        showReward(milestone);
        window.scrollTo(0,0);
        if(this.stats.vibrate) navigator.vibrate?.(12);
      }
    } catch(e) {
      const alert=this.host.querySelector('[role="alert"]');
      if(!this.closed && alert) alert.textContent=e.message;
    } finally {this.busy=false;}
  }
}

export const drills={write:'Yazma',gap:'Boşluk doldurma',article:'Artikel',plural:'Çoğul'};
export class Drill {
  constructor(options) {
    Object.assign(this,options);
    this.mode='drill';
    this.items=shuffle(exercises(this.source,this.kind)).slice(0,10);
    this.index=this.correct=0;
    this.total=this.items.length;
    this.render();
  }
  stop(){}
  render() {
    this.answered=false;
    this.assisted=false;
    const q=this.items[this.index];
    if (!q) {
      this.done=true;
      this.host.innerHTML=`<main class="practice"><section class="panel empty"><h1>Tur tamamlandı</h1>
        <p>İlk denemede ${this.correct} / ${this.total} doğru</p>${finishButton}</section></main>`;
      return;
    }
    const isArticle=this.kind==='article';
    this.host.innerHTML=`<main class="practice drill">
      ${header(this.index,this.items.length,q.w.id,this.stats)}
      <section class="panel recall"><span class="eyebrow">${q.retry?'Tekrar · ':''}${{write:'Almancasını yaz',gap:'Boşluğu tamamla',article:'Artikeli seç',plural:'Çoğul biçimi veya ekini yaz'}[this.kind]}</span>
        <h2 lang="${this.kind==='write'?'tr':'de'}">${esc(q.prompt)}</h2>
      </section>
      <div id="task">${isArticle?`<div class="segmented">${['der','die','das'].map(a=>
        `<button data-a="check" data-id="${a}">${a}</button>`).join('')}</div>`:
        `<label class="form-field">Yanıtın<input lang="de" id="typed" enterkeyhint="done" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
        <div class="letters">${[...'äöüß'].map(c=>`<button data-a="letter" data-id="${c}">${c}</button>`).join('')}<button data-a="caps" aria-label="Büyük harf" aria-pressed="false">Aa</button></div>
        <button class="primary wide" data-a="check">Kontrol et</button>`}
        <div class="utility"><button class="link" data-a="unknown">Bilmiyorum</button>
        ${!isArticle && q.answer.length>2?'<button data-a="clue" class="link">İpucu</button>':''}</div>
      </div></main>`;
  }
  act(a,id) {
    if (a==='exit') return this.exit();
    if (this.done) return;
    if (a==='next' && this.answered) {this.index++;this.render();window.scrollTo(0,0);return;}
    const input=this.host.querySelector('#typed');
    if(a==='caps' && input) {
      const toggle=this.host.querySelector('[data-a="caps"]');
      this.upper=toggle.getAttribute('aria-pressed')!=='true';
      toggle.setAttribute('aria-pressed',String(this.upper));
      this.host.querySelectorAll('[data-a="letter"]').forEach((b,i)=>{
        b.dataset.id=b.textContent=(this.upper?'ÄÖÜẞ':'äöüß')[i];
      });
      input.focus();
      return;
    }
    if(a==='clue' && input) {
      const clue=this.host.querySelector('[data-a="clue"]');
      clue.textContent='İlk harf · '+[...this.items[this.index].answer][0];
      clue.disabled=this.assisted=true;
      input.focus();
      return;
    }
    if (a==='letter' && input) {
      input.setRangeText(id,input.selectionStart,input.selectionEnd,'end');
      input.focus();
    }
    if (!['unknown','check'].includes(a) || this.answered) return;
    const text=a==='unknown'?'':id||input?.value;
    if (a==='check' && !text?.trim()) {input?.focus();return;}
    this.answered=true;
    const q=this.items[this.index];
    const {correct,at,expected,received}=checkText(text,q.variants);
    if(!q.retry) {
      if(correct && !this.assisted) this.correct++;
      else this.items.splice(this.index+3,0,{...q,retry:true});
      recordPractice(this.stats,q.w.id,correct && !this.assisted?3:1,this.kind);
      this.save();
    }
    const isArticle=this.kind==='article';
    const diff=!correct && text && !isArticle ?
      `<p>${at}. karakterde “${esc(received)}” yerine “${esc(expected)}” bekleniyor.</p>`:'';
    const context=`${q.w.exampleDe?`<p lang="de" class="context">${esc(q.w.exampleDe)}</p>`:''}
      ${this.kind!=='write' && q.w.tr?`<p>${esc(q.w.tr)}</p>`:''}`;
    const verdict=correct?icon('check',18)+(this.assisted?' İpucuyla doğru':' Doğru'):text?icon('close',18)+' Yanlış':'Doğru cevap';
    const attempt=!correct && text?`<p class="attempt">Yanıtın · <b lang="de">${esc(text)}</b></p>`:'';
    const next=`<button class="primary wide" data-a="next">${this.index+1===this.items.length?'Bitir':this.items[this.index+1].retry?'Tekrar dene':'Sonraki soru'}</button>`;
    if(isArticle) {
      const face=this.host.querySelector('.recall');
      face.setAttribute('role','status');
      face.innerHTML=`<span class="eyebrow">${verdict}</span>
        <h2 lang="de">${article(q.answer)} ${esc(q.prompt)}</h2>
        <div class="article-result">${context}${attempt}</div>`;
      this.host.querySelector('#task').innerHTML=next;
    } else {
      this.host.querySelector('#task').innerHTML=`<section class="feedback" role="status">${attempt}
        <strong>${correct?verdict:'Doğru cevap'} · <span lang="de">${q.w.term===q.answer?articleText(q.w):esc(q.answer)}</span></strong>${diff}
        ${context}</section>${next}`;
    }
    this.host.querySelector('[data-a="next"]').focus();
  }
}
