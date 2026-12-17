import {buildDeck, buildTest, makeBoard, selectTile, fmtDuration, fallDuration} from './vendor/studydeck.mjs';
import {grades, recordPractice, Rating, percent} from './model.mjs';
import {esc, modes, progress, iconButton, saveButton} from './ui.mjs';
import {icon} from './icons.mjs';
import {articleText,notes} from './german.mjs';

const sizeClass = s => s.length>64?'very-long':s.length>31?'long':'';
const letters = 'ABCD';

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
      // Preserve each randomised column and keep the DOM and keyboard order aligned.
      const terms=this.board.tiles.filter(t=>t.role==='term');
      const defs=this.board.tiles.filter(t=>t.role==='def');
      this.board.tiles=terms.flatMap((t,i)=>[t,defs[i]]);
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
  get title() { return modes[this.mode]; }

  render() {
    this.stop();
    const content = this.done ? this.summary() : this.mode==='cards'?this.flash()
      :this.mode==='match'?this.match():this.quiz();
    this.host.innerHTML = `<main class="practice ${this.mode} ${this.done?'finished':''}">
      <header class="play-top">
        ${iconButton('exit','close','Çalışmadan çık')}
        ${this.mode==='cards'&&!this.done?`<strong>${this.index+1} / ${this.total}</strong>${saveButton(this.word.id,this.stats)}`:
          `<h1>${this.title}</h1>${this.done?'':this.timed?iconButton('pause','pause','Duraklat'):`<strong>${Math.min(this.total,this.index+1)} / ${this.total}</strong>`}`}
      </header>
      ${this.done||this.mode==='race'?'':progress(this.index,this.total)}
      <div id="round">${content}</div>
      <div class="pause-cover" hidden><h2>Oyun duraklatıldı</h2><button class="primary" data-a="pause">Devam et ${icon('play',17)}</button></div>
    </main>`;
    if (this.timed && !this.done && !this.answered) this.runTimer();
  }

  flashFace() {
    const w=this.word;
    const german=this.flipped===this.reverse;
    const face=german?w.term:w.tr;
    const details=this.flipped?notes(w):'';
    return `<div class="sheet-stack">
      <div class="card-surface">
        <button class="flash-card ${this.flipped?'flipped':''}" data-a="flip" aria-pressed="${this.flipped}">
          <span class="eyebrow">${german?'Almanca':'Türkçe'}</span>
          <span class="card-line ${sizeClass(face)}" lang="${german?'de':'tr'}"><strong class="card-word">${german?articleText(w):esc(w.tr)}</strong></span>
          <span class="flip-tip">${icon('repeat',16)} Kartı çevir</span>
        </button>
        ${details?`<div class="word-notes">${details}</div>`:''}
      </div>
    </div>`;
  }
  reveal() {
    return `<button class="primary reveal" data-a="flip">Cevabı göster</button>`;
  }
  flash() {
    return `${this.flashFace()}
    ${this.flipped?`<div class="judge"><div class="ratings">${grades.map((label,i)=>
      `<button data-a="grade" data-id="${i+1}" class="grade-${i+1}">${label}</button>`).join('')}</div></div>`:this.reveal()}`;
  }
  optionText(value) {
    return this.reverse?articleText(this.choices.find(w=>w.term===value) || value):esc(value);
  }
  testPrompt(q,allowReverse) {
    const lang=this.reverse?'tr':'de';
    const word=this.reverse?esc(q.prompt):articleText(this.course.byId.get(q.id));
    return `<div class="sheet-stack">
      <section class="panel prompt">
        <span class="eyebrow">${this.reverse?'Türkçe':'Almanca'}</span>
        <span class="card-line ${sizeClass(q.prompt)}" lang="${lang}"><strong class="card-word">${word}</strong></span>
        ${q.shown?`<span class="separator">=</span><b lang="${this.reverse?'de':'tr'}">${this.optionText(q.shown)}</b>`:''}
        ${allowReverse?iconButton('direction','repeat','Soru yönünü değiştir'):''}
      </section>
    </div>`;
  }
  quiz({numbered=false,allowReverse=false}={}) {
    const race=this.mode==='race', q=this.question;
    const strong=race?`<strong lang="${this.reverse?'tr':'de'}" class="${sizeClass(q.prompt)}">${this.reverse?esc(q.prompt):articleText(this.course.byId.get(q.id))}</strong>`:'';
    return `${race?`<div class="quiz-top"><b>${this.good} puan</b>
        <span class="countdown">${icon('time',16)}<span role="timer"></span></span><span class="lives">${this.lives} hak</span>
      </div><section class="field"><div class="falling">${strong}</div></section>`:
      this.testPrompt(q,allowReverse)}
    <div class="options ${q.type}">${q.options.map((o,i)=>`<button data-a="answer" data-id="${i}">
      <kbd>${numbered?i+1:letters[i]}</kbd><span lang="${this.reverse&&q.type==='mc'?'de':'tr'}">${q.type==='tf'?esc(o.text):this.optionText(o.text)}</span></button>`).join('')}</div>
    <div role="status" class="response"></div>`;
  }
  match() {
    return `<div class="quiz-top"><b>${this.index} / ${this.total} çift</b>
      <span class="clock">${icon('time',18)} <strong>${fmtDuration(this.elapsed)}</strong></span></div>
      <div class="tiles">${this.board.tiles.map((t,i)=>`<button data-a="tile" data-id="${i}" aria-pressed="${this.board.selected===i}"
        class="tile ${sizeClass(t.text)} ${t.matched?'matched':''}" lang="${t.role==='term'?'de':'tr'}" ${t.matched?'disabled':''}>
        ${t.matched?icon('check',22):`<span class="card-word">${t.role==='term'?articleText(this.board.picked[t.pairId]):esc(t.text)}</span>`}</button>`).join('')}</div>
      <p role="status" class="instruction">${this.board.mistakes?this.board.mistakes+' hata':''}</p>`;
  }

  runTimer() {
    let start;
    const clock=this.host.querySelector('.clock strong');
    const field=this.host.querySelector('.field');
    const falling=field?.querySelector('.falling');
    const countdown=this.host.querySelector('[role=timer]');
    let seconds;
    const duration=field ? fallDuration(this.good,this.question) : Infinity;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick=now=>{
      start??=now-this.elapsed;
      this.elapsed=Math.max(0,now-start);
      if (clock) clock.textContent=fmtDuration(this.elapsed);
      if (field) {
        const p=Math.min(1,this.elapsed/duration);
        const left=Math.max(0,Math.ceil((duration-this.elapsed)/1000));
        if(seconds!==left){seconds=left;countdown.textContent=left+' sn';}
        falling.style.transform=`translateY(${(reduce ? .45 : p)*Math.max(0,field.clientHeight-falling.offsetHeight-20)}px)`;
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
    recordPractice(this.stats,id,grade,this.mode);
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
      this.host.querySelector('.lives').textContent=this.lives+' hak';
    }
    if (this.mode==='race') {
      this.host.querySelector('.play-top [data-a="pause"]').disabled=true;
      this.host.querySelector('.quiz-top b').textContent=this.good+' puan';
    }
    this.host.querySelectorAll('[data-a="answer"]').forEach((button,i)=>{
      button.disabled=true;
      if (q.options[i].correct || i===index) {
        const hit=q.options[i].correct;
        button.classList.add(hit?'correct':'wrong');
        button.insertAdjacentHTML('beforeend',icon(hit?'check':'close',18)+`<span class="sr-only">${hit?'Doğru cevap':'Yanlış cevap'}</span>`);
      }
    });
    const last=this.index===this.total-1 || !this.lives;
    const response=this.host.querySelector('.response');
    response.classList.add(correct?'yes':'no');
    response.innerHTML=`<div><b>${correct?'Doğru':index===-1?'Süre doldu':'Yanlış'}</b>
      ${!correct?`<p>${this.optionText(q.correctText)}</p>`:''}</div>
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
    else this.render();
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
    const title=match?'Eşleştirme sonucu':race&&!this.lives?'Yarış bitti':'Tur tamamlandı';
    const result=match?fmtDuration(this.elapsed):race?this.good+' puan':`${this.good} / ${this.index}`;
    return `<section class="panel summary">
      <h2>${title}</h2><strong class="result">${result}</strong>
      <p>${match?this.board.mistakes+' hata · En iyi süren '+fmtDuration(this.best):
         race?this.index+' soru · En iyi puanın '+this.best:
         this.mode==='cards'?(this.missed.length?this.missed.length+' kartı tekrar çalışabilirsin.':'Tüm kartlar tamamlandı'):
         '%'+percent(this.good,this.index)+' doğru'}</p>
      ${this.missed.length?`<button class="primary" data-a="missed">Zorlandıklarımı çalış (${this.missed.length}) ${icon('right',18)}</button>`:''}
      <button class="${this.missed.length?'secondary':'primary'}" data-a="restart">${icon('repeat',18)} Yeniden başla</button>
      <button class="link" data-a="exit">Çalışmayı bitir</button>
      ${this.missed.length?`<div class="mistakes">${this.missed.map(id=>{
        const w=this.course.byId.get(id);
        return `<p><strong lang="de">${articleText(w)}</strong><span>${esc(w.tr)}</span></p>`;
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
      if (action==='flip') {this.flipped=!this.flipped;this.render();}
      if (action==='grade' && this.flipped && [1,2,3,4].includes(+id)) {
        this.score(this.word.id,+id);this.next();
      }
    } else if (this.mode==='match') {
      if (action==='tile') this.tile(+id);
    } else if (action==='answer' && this.question.options[+id]) this.answer(+id);
    else if (action==='next' && this.answered) this.next();
  }
}
