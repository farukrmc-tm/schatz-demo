import {buildDeck, buildTest, makeBoard, selectTile, fmtDuration, fallDuration, burst} from './vendor/studydeck.mjs';
import {preview, record, Rating, percent} from './model.mjs';
import {esc, modes, modeArt, progress, iconButton, saveButton, badge} from './ui.mjs';
import {icon} from './icons.mjs';

const sizeClass = s => s.length>64?'very-long':s.length>31?'long':'';
const flipTip = 'Kartı çevir';
const letters = '1234';
const moving=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;

export function playTitle(mode,name) {
  return `<div class="play-title">${modeArt(mode)}<div><h1>${modes[mode][0]}</h1><small>${esc(name)}</small></div></div>`;
}

export function markAnswer(button,right,celebrate) {
  button.classList.add(right?'correct':'wrong');
  button.querySelector('kbd').innerHTML=icon(right?'check':'close',19);
  if (right && celebrate) burst(button);
}

export class Practice {
  constructor(options) {
    Object.assign(this,options);
    this.start();
  }
  start(missed = null) {
    this.stop();
    this.done = this.locked = this.flipped = this.paused = this.answered = false;
    this.index = this.good = this.elapsed = 0;
    this.missed = [];
    this.lives = 3;
    this.mode = missed ? 'cards' : this.originalMode;
    this.deck = buildDeck(this.source, missed, this.shuffle && !missed);
    if (this.mode==='match') {
      this.board = makeBoard(this.deck);
      this.deck = this.board.picked;
    }
    if (this.mode==='test' || this.mode==='race') {
      this.questions = buildTest(this.deck,this.choices,this.reverse,this.mode==='race');
      this.deck = this.questions.map(q=>this.course.byId.get(q.id));
    }
    this.render();
  }
  stop() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.delay);
  }
  get timed() { return this.mode==='match' || this.mode==='race'; }
  get word() { return this.deck[this.index]; }
  get question() { return this.questions[this.index]; }
  get total() { return this.deck.length; }

  render() {
    this.stop();
    const content = this.done ? this.summary() : this.mode==='cards'?this.flash()
      :this.mode==='match'?this.match():this.quiz();
    this.host.innerHTML = `<main class="practice ${this.mode} ${this.done?'finished':''}">
      <header class="play-top">
        ${iconButton('exit','close','Çalışmadan çık')}
        ${playTitle(this.mode,this.name)}
        ${this.done?'':this.timed?iconButton('pause','pause','Duraklat'):`<strong>${Math.min(this.total,this.index+1)} / ${this.total}</strong>`}
      </header>
      ${this.done?'':progress(this.index,this.total)}
      <div id="round">${content}</div>
      <div class="pause-cover" hidden><h2>Oyun duraklatıldı</h2><button class="primary" data-a="pause">Devam et ${icon('play',17)}</button></div>
    </main>`;
    if (this.timed && !this.done && !this.answered) this.runTimer();
  }

  // Keep just one accessible face. The old face is decorative during the turn.
  flip() {
    const old=this.host.querySelector('.flash-card');
    this.flipped=!this.flipped;
    this.render();
    const card=this.host.querySelector('.flash-card');
    if (!card?.animate || !moving()) return;
    old.removeAttribute('data-a');
    old.setAttribute('aria-hidden','true');
    old.inert=true;
    old.classList.add('outgoing');
    card.parentElement.append(old);
    const sign=this.flipped?1:-1;
    const turn=(el,from,to)=>el.animate([from,to].map(angle=>({
      transform:`perspective(1200px) rotateY(${sign*angle}deg)`
    })),{duration:410,easing:'cubic-bezier(.35,.06,.24,1)',fill:'both'});
    turn(old,0,-180).onfinish=()=>old.remove();
    turn(card,180,0).onfinish=e=>e.target.cancel();
  }
  flashFace() {
    const w=this.word;
    const front=this.reverse?w.tr:w.term, back=this.reverse?w.term:w.tr;
    const side=this.flipped ? back : front;
    const de=this.flipped===this.reverse;
    const sample=de?w.exampleDe:w.exampleTr;
    return `<div class="sheet-stack">
      ${saveButton(w.id,this.stats)}
      <button class="flash-card ${this.flipped?'flipped':''}" data-a="flip" aria-pressed="${this.flipped}">
        <span class="eyebrow"><span class="flag ${de?'de':'tr'}"></span>${de?'Almanca':'Türkçe'}</span>
        <strong lang="${de?'de':'tr'}" class="${sizeClass(side)}">${esc(side)}</strong>
        ${sample?`<span class="example" lang="${de?'de':'tr'}">${esc(sample)}</span>`:''}
        <span class="flip-tip">${icon('repeat',16)} ${flipTip}</span>
      </button>
    </div>`;
  }
  flash() {
    const w=this.word;
    return `${this.flashFace()}
    ${this.flipped?`<div class="judge"><p>Bu kelimeyi ne kadar iyi hatırladın?</p>
      <div class="ratings">${preview(this.stats,w.id).map(({label,grade,wait})=>
        `<button data-a="grade" data-id="${grade}" class="grade-${grade}">${label}<small>${wait}</small></button>`).join('')}</div>
      <small>Puanına göre bir sonraki tekrar planlanır.</small></div>`
    :`<button class="primary reveal" data-a="flip">Cevabı göster ${icon('repeat',17)}</button>`}`;
  }

  quiz() {
    const race=this.mode==='race', q=this.question;
    const strong=`<strong lang="${this.reverse?'tr':'de'}" class="${sizeClass(q.prompt)}">${esc(q.prompt)}</strong>`;
    return `<div class="quiz-top">
      <b>${race?this.good+' puan':q.type==='tf'?'Doğru veya yanlış':this.reverse?'Almancasını seç':'Türkçesini seç'}</b>
      ${race?`<span class="lives" aria-label="${this.lives} can">${[0,1,2].map(i=>`<i class="${i<this.lives?'live':''}">${icon('heart',20)}</i>`).join('')}</span>`
        :`<small>${this.good} doğru</small>`}
    </div>
    ${race?`<section class="field">
      <div class="countdown" role="timer"><span></span></div>
      ${strong}
      <p class="race-prompt">${this.reverse?'Almanca':'Türkçe'} karşılığını seç</p>
      <div class="time-bar"></div></section>`
    :`<section class="panel prompt">${strong}${q.shown?`<span class="separator">=</span><b>${esc(q.shown)}</b>`:''}</section>`}
    <div class="options ${q.type}">${q.options.map((o,i)=>`<button data-a="answer" data-id="${i}">
      <kbd>${letters[i]}</kbd><span>${esc(o.text)}</span></button>`).join('')}</div>
    <div role="status" class="response"></div>`;
  }
  match() {
    return `<div class="quiz-top"><b>${this.index} / ${this.total} çift</b>
      <span class="clock">${icon('time',18)} <strong>${fmtDuration(this.elapsed)}</strong></span></div>
      <p class="instruction">Almanca kelimeleri Türkçe karşılıklarıyla eşleştir.</p>
      <div class="tiles">${this.board.tiles.map((t,i)=>`<button data-a="tile" data-id="${i}" aria-pressed="${this.board.selected===i}"
        class="tile ${sizeClass(t.text)} ${t.matched?'matched':''}" lang="${t.role==='term'?'de':'tr'}" ${t.matched?'disabled':''}>
        ${t.matched?icon('check',24):esc(t.text)}</button>`).join('')}</div>
      <p role="status" class="instruction">${this.board.mistakes} hata</p>`;
  }

  runTimer() {
    const start=performance.now()-this.elapsed;
    const clock=this.host.querySelector('.clock strong');
    const field=this.host.querySelector('.field');
    const countdown=field?.querySelector('.countdown span');
    const bar=field?.querySelector('.time-bar');
    const duration=field ? fallDuration(this.good,this.question) : Infinity;
    let lastSecond;
    const tick=now=>{
      this.elapsed=Math.max(0,now-start);
      if (clock) clock.textContent=fmtDuration(this.elapsed);
      if (field) {
        const p=Math.min(1,this.elapsed/duration);
        const remaining=Math.max(0,Math.ceil((duration-this.elapsed)/1000));
        if (lastSecond!==remaining) {
          countdown.textContent=remaining+' sn';
          field.classList.toggle('urgent',remaining<=3);
          lastSecond=remaining;
        }
        bar.style.transform=`scaleX(${1-p})`;
        if (p===1) {this.answer(-1);return;}
      }
      this.frame=requestAnimationFrame(tick);
    };
    this.frame=requestAnimationFrame(tick);
  }
  pause() {
    if (!this.timed || this.done || this.answered || this.locked) return;
    this.paused=!this.paused;
    const layer=this.host.querySelector('.pause-cover');
    layer.hidden=!this.paused;
    this.host.querySelector('#round').inert=this.paused;
    const button=this.host.querySelector('.play-top [data-a="pause"]');
    button.innerHTML=icon(this.paused?'play':'pause');
    button.setAttribute('aria-label',this.paused?'Devam et':'Duraklat');
    if (this.paused) {
      cancelAnimationFrame(this.frame);
      layer.querySelector('button').focus();
    } else this.runTimer();
  }

  score(id,grade) {
    record(this.stats,id,grade,this.mode);
    if (grade===Rating.Again) this.missed.push(id);
    else this.good++;
    this.save();
  }
  answer(index) {
    if (this.answered || this.done || this.paused) return;
    this.answered=true;
    cancelAnimationFrame(this.frame);
    const q=this.question;
    const correct=!!q.options[index]?.correct;
    this.score(q.id,correct?Rating.Good:Rating.Again);
    if (this.mode==='race' && !correct) {
      this.lives--;
      this.host.querySelector('.lives .live')?.classList.remove('live');
      this.host.querySelector('.lives').setAttribute('aria-label',this.lives+' can');
    }
    if (this.mode==='race') {
      this.host.querySelector('.play-top [data-a="pause"]').disabled=true;
      this.host.querySelector('.quiz-top b').textContent=this.good+' puan';
      this.host.querySelector('.field').classList.remove('urgent');
    }
    this.host.querySelectorAll('[data-a="answer"]').forEach((button,i)=>{
      button.disabled=true;
      if (q.options[i].correct || i===index) markAnswer(button,q.options[i].correct,correct);
    });
    const last=this.index===this.total-1 || !this.lives;
    const response=this.host.querySelector('.response');
    response.classList.add(correct?'yes':'no');
    if (this.mode==='race' && correct && !last) {
      response.textContent='Doğru! +1 puan';
      this.delay=setTimeout(()=>this.next(),680);
      return;
    }
    response.innerHTML=`<div><b>${correct?'Doğru!':index===-1?'Süre doldu':'Yanlış'}</b>
      <p>${esc(q.prompt)} · ${esc(q.correctText)}</p></div>
      <button class="primary small" data-a="next">${last?'Sonucu gör':'Devam'} ${icon('right',17)}</button>`;
    response.querySelector('button').focus({preventScroll:true});
    response.scrollIntoView?.({block:'nearest'});
  }
  tile(i) {
    if (this.locked || this.done) return;
    const event=selectTile(this.board,i);
    if (!event) return;
    const buttons=this.host.querySelectorAll('.tile');
    if (event.state==='miss') {
      this.locked=true;
      event.indices.forEach(idx=>buttons[idx].classList.add('wrong'));
      this.delay=setTimeout(()=>{
        this.locked=false;
        this.render();
        if (document.hidden) this.pause();
      },500);
    } else if (event.state==='match') {
      this.score(event.card.id,event.firstTry?Rating.Good:Rating.Again);
      this.index++;
      if (event.finished) this.finish();
      else this.render();
    } else {
      buttons[i].setAttribute('aria-pressed',String(event.state==='selected'));
    }
  }
  next() {
    this.index++;
    this.answered=this.flipped=false;
    this.elapsed=0;
    if (this.index>=this.total || !this.lives) this.finish();
    else {
      this.render();
      if (this.timed && document.hidden) this.pause();
    }
    window.scrollTo(0,0);
  }
  finish() {
    this.done=true;
    const key=`${this.mode}/${this.scope}/${this.total}`;
    if (this.timed) {
      const value=this.mode==='match'?Math.max(1,Math.round(this.elapsed)):this.good;
      const previous=this.stats.best[key];
      this.stats.best[key]=previous==null?value:this.mode==='match'?Math.min(value,previous):Math.max(value,previous);
      this.best=this.stats.best[key];
      this.save();
    }
    this.render();
    window.scrollTo(0,0);
  }
  summary() {
    const match=this.mode==='match', race=this.mode==='race';
    const title=match?'Tüm çiftleri buldun!':race&&!this.lives?'Yarış bitti':'Turu tamamladın!';
    const result=match?fmtDuration(this.elapsed):race?this.good+' puan':`${this.good} / ${this.index}`;
    return `<section class="panel summary">${badge('trophy',3)}
      <h2>${title}</h2><strong class="result">${result}</strong>
      <p>${match?this.board.mistakes+' hata · En iyi süren '+fmtDuration(this.best):
         race?this.index+' soru · En iyi puanın '+this.best:
         this.mode==='cards'?(this.missed.length?this.missed.length+' kartı tekrar çalışabilirsin.':'Tüm kartları hatırladın!'):
         '%'+percent(this.good,this.index)+' doğru'}</p>
      <p class="explain">Tekrar planın güncellendi.</p>
      ${this.missed.length?`<button class="primary" data-a="missed">Zorlandıklarımı çalış (${this.missed.length}) ${icon('right',18)}</button>`:''}
      <button class="${this.missed.length?'secondary':'primary'}" data-a="restart">${icon('repeat',18)} Yeniden başla</button>
      <button class="link" data-a="exit">Çalışmayı bitir</button>
      ${this.missed.length?`<div class="mistakes">${this.missed.map(id=>{
        const w=this.course.byId.get(id);
        return `<p><strong lang="de">${esc(w.term)}</strong><span>${esc(w.tr)}</span></p>`;
      }).join('')}</div>`:''}</section>`;
  }
  act(action,id) {
    if (action==='exit') { this.stop();this.exit();return; }
    if (action==='pause') {this.pause();return;}
    if (this.paused || this.locked) return;
    if (this.done) {
      if (action==='restart') this.start();
      if (action==='missed' && this.missed.length) this.start(this.missed);
      return;
    }
    if (this.mode==='cards') {
      if (action==='flip') this.flip();
      if (action==='grade' && this.flipped && [1,2,3,4].includes(+id)) {
        this.score(this.word.id,+id);this.next();
      }
    } else if (this.mode==='match') {
      if (action==='tile') this.tile(+id);
    } else if (action==='answer' && this.question.options[+id]) this.answer(+id);
    else if (action==='next' && this.answered) this.next();
  }
}
