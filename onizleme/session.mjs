import {landscape} from './scenery.mjs';
import {dailyRail,reward,clearReward,showReward} from './journey.mjs';
import {grades,preview,sides,queue,day} from './model.mjs';
import {assess,undo} from './learning.mjs';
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
