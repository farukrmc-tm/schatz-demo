import {icon} from './icons.mjs';
import {labels, number, day, shift, streak, queue, percent, filterWords, isDue, State} from './model.mjs';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
export const modes = {
  cards:['Kartlar','Çevir ve hatırla'],
  test:['Test','4 seçenek · Sınırsız'],
  match:['İkili eşleştirme','İki sütunda eşleştir'],
  race:['Kelime yarışı','Zamana karşı oyna']
};
export const progress = (n,d) => `<span class="track" role="progressbar" aria-label="İlerleme" aria-valuenow="${percent(n,d)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${percent(n,d)}%"></i></span>`;
export const iconButton = (a,name,label,other='') =>
  `<button type="button" class="icon-btn" data-a="${a}" aria-label="${esc(label)}" title="${esc(label)}" ${other}>${icon(name)}</button>`;
export const back = (link, text) => `<a class="back" href="${link}">${icon('left',17)}${esc(text)}</a>`;
export const badge = (name,tone=0) => `<span class="badge tone${tone}">${icon(name,23)}</span>`;

export function saveButton(id, stats) {
  const active = stats.saved.includes(id);
  return iconButton('save','save',active?'Kaydedilenlerden kaldır':'Kelimeyi kaydet',
    `data-id="${esc(id)}" aria-pressed="${active}"`);
}

export function modeButtons() {
  return `<div class="modes">${Object.entries(modes).map(([id,[title,desc]],i) =>
    `<button class="mode" data-a="setup" data-id="${id}">${badge(id,i)}<span><strong>${title}</strong><small>${desc}</small></span>${icon('next',17)}</button>`).join('')}</div>`;
}

function nav(active,id) {
  return `<nav class="navigation" aria-label="Ana menü">${[
    ['study','home','Çalış'], ['words','book','Kelimeler'], ['progress','chart','İlerleme']
  ].map(([page,name,label]) => `<a href="#${page}/${id}" ${active===page?'aria-current="page"':''}>${icon(name)}${label}</a>`).join('')}</nav>`;
}

export function shell({course,stats,view}, content) {
  const current = ['progress','words'].includes(view) ? view : 'study';
  const dark = document.documentElement.dataset.theme === 'dark';
  const days = streak(stats);
  return `<header class="site"><div class="wrap site-row">
    <a class="brand" href="#study/${course.id}"><img width="41" height="41" alt="" src="assets/mark.svg">Schatz</a>
    ${nav(current,course.id)}
    <div class="tools">
      <a href="#progress/${course.id}" class="flame" aria-label="${days} günlük seri">${icon('flame',21)}${days}</a>
      <a class="icon-btn" href="#words/${course.id}/saved" aria-label="Kaydedilenler" title="Kaydedilenler">${icon('save')}</a>
      ${iconButton('theme',dark?'sun':'moon',dark?'Açık temaya geç':'Koyu temaya geç')}
    </div>
  </div></header>
  <main class="wrap main" id="main">
    ${['study','words','progress'].includes(view)?`
    <div class="course-line">
      <div class="heading">
        <h1>${view==='study'?course.label:view==='words'?'Kelimeler':'İlerleme'}</h1>
        <span>${view!=='study'?course.label+' · ':''}${number(course.words.length)} kelime · ${course.topics.length} konu</span>
      </div>
      <nav aria-label="Seviye seç" class="switcher">
        ${Object.entries(labels).map(([id,label])=>`<a href="#${view}/${id}" ${course.id===id?'aria-current="page"':''}>${label}</a>`).join('')}
      </nav>
    </div>`:''}
    ${content}
  </main>`;
}

export function emptyLevel(view,course) {
  return `<section class="panel empty">${badge('book')}
    <h2>${course.label} kelimeleri henüz eklenmedi</h2>
    <p>${view==='progress'?'Bu seviyede çalışmaya başladığında ilerlemen burada görünecek.':'Bu seviyenin kelime listesi eklendiğinde çalışmaya başlayabilirsin.'}</p>
    <a class="primary" href="#${view}/testdaf">TestDaF’a geç ${icon('right',18)}</a></section>`;
}

const topicIcons = {graduate:'college', clock:'time',activity:'race',brain:'star',wallet:'cards',spark:'star',bolt:'race',chat:'book',briefcase:'test',scale:'college',train:'match',radio:'cards',chip:'test',compass:'target'};
function topicBadge(topic) {
  return badge(topicIcons[topic.icon] || topic.icon, [0,1,2,3,4,5][topic.index%6]);
}

export function topicList({course,stats}, all) {
  return `<section class="section"><div class="title-row"><h2>Konular</h2>
    ${course.topics.length>6?`<button data-a="all-topics" aria-expanded="${all}" class="link">${all?'Daha az göster':'Tümünü gör ('+course.topics.length+')'} ${icon(all?'down':'right',17)}</button>`:''}</div>
    <div class="topics">${course.topics.slice(0,all?undefined:6).map(t=>{
      const count=t.words.filter(w=>stats.cards[w.id]).length;
      return `<a class="topic panel" href="#topic/${course.id}/${t.id}">
        <div class="topic-name">${topicBadge(t)}<div><h3>${esc(t.title)}</h3><small>${t.words.length} kelime · ${t.sets.length} set</small></div>${icon('next',17)}</div>
        <div class="topic-foot">${progress(count,t.words.length)}<small>%${percent(count,t.words.length)}</small></div>
      </a>`;
    }).join('')}</div></section>`;
}

function goalPanel(stats,today,now) {
  const weekday=(now.getDay()+6)%7;
  const pct=percent(Math.min(today,stats.goal),stats.goal);
  return `<section class="goal panel">
    <div class="title-row"><h2>Günlük hedef</h2>${iconButton('goal','pencil','Günlük hedefi değiştir')}</div>
    <div class="goal-count"><div class="ring" style="--p:${pct}%">${icon(pct===100?'check':'target',24)}</div>
      <div><strong>${today} <span>/ ${stats.goal} kelime</span></strong>
        <small>${today>=stats.goal?'Bugünkü hedefine ulaştın!':today===0?'İlk kartınla başla':`Hedefine ${stats.goal-today} kelime kaldı`}</small></div>
    </div>
    <div class="week">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map((short,i)=>{
      const d=shift(now,i-weekday), count=stats.history[day(d)]?.unique || 0;
      return `<div class="${count?'done ':''}${weekday===i?'today':''}" aria-label="${d.toLocaleDateString('tr-TR',{weekday:'long'})}, ${count} kelime">
        <span>${short}</span><b>${count?icon('check',15):d.getDate()}</b></div>`;
    }).join('')}</div></section>`;
}

export function home(ctx) {
  const {course,stats}=ctx, now=new Date();
  const {today, daily, due, upcoming}=queue(course,stats,now);
  const review=Math.min(due.length,daily.length);
  const extra=today>=stats.goal;
  const subtitle = [
    review && review+' tekrar',
    daily.length>review && (daily.length-review)+' yeni kelime'
  ].filter(Boolean).join(' · ');
  return `<div class="dashboard">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">${icon('star',16)} Akıllı tekrar</span>
        <h2>${!daily.length?'Tüm kartlar güncel':review?'Tekrar zamanı':extra?'Bir tur daha?':'Bugünün kelimeleri'}</h2>
        <p>${daily.length?subtitle:`Sıradaki tekrar ${formatDue(stats.cards[upcoming[0].id])}`}</p>
        <button class="primary" data-a="${daily.length?'daily':'setup'}" data-id="cards">${!daily.length?'Kartları incele':review?'Tekrara başla':today&&!extra?'Devam et':'Çalışmaya başla'} ${icon('right',19)}</button>
      </div>
      <img class="hero-art" src="assets/cards.svg" width="344" height="242" alt="">
    </section>${goalPanel(stats,today,now)}
  </div>
  ${ctx.resume?`<button class="panel resume-match" data-a="resume">
    ${badge('match',2)}<span><strong>Eşleştirmeye devam et</strong>
    <small>${esc(ctx.resume.name)} · ${ctx.resume.good} doğru · ${ctx.resume.wrong} hata</small></span>
    ${icon('right',18)}</button>`:''}
  <section class="section"><div class="title-row"><h2>Çalışma modları</h2></div>${modeButtons()}</section>
  <div id="topics">${topicList(ctx,ctx.allTopics)}</div>`;
}

export function formatDue(card) {
  if (!card) return 'Yeni';
  if (isDue(card)) return 'Şimdi';
  const when=new Date(card.due);
  const time=when.toLocaleTimeString('tr-TR',{hour:'2-digit', minute:'2-digit'});
  return (day(when)===day()?'bugün':when.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}))+' · '+time;
}

export function topicPage({course,stats,topic}) {
  return `${back('#study/'+course.id,course.label)}<div class="detail-title">${topicBadge(topic)}
    <div><h1>${esc(topic.title)}</h1><p>${topic.words.length} kelime · ${topic.sets.length} set</p></div>
    <a class="secondary" href="#words/${course.id}/all/${topic.id}">Kelimeleri gör ${icon('right',17)}</a></div>
    ${modeButtons()}
    <section class="section"><div class="title-row"><h2>Kelime setleri</h2></div><div class="sets">
    ${topic.sets.map((words,i)=>{
      const n=words.filter(w=>stats.cards[w.id]).length;
      return `<a class="panel set-row" href="#set/${course.id}/${topic.id}/${i+1}">
      <div class="title-row"><h3>Set ${i+1}</h3><small>${n} / ${words.length} kelime</small></div>
      <div class="preview" lang="de">${words.slice(0,3).map(w=>esc(w.term)).join(' · ')}</div>${progress(n,words.length)}</a>`;
    }).join('')}</div></section>`;
}

export function rows(words,stats) {
  return words.map(w=>`<div class="word-row">
    <button data-a="word" data-id="${esc(w.id)}"><strong lang="de">${esc(w.term)}</strong><span>${esc(w.tr)}</span></button>
    ${saveButton(w.id,stats)}</div>`).join('');
}

export function setPage({course,stats,topic,setIndex}) {
  const words=topic.sets[setIndex];
  return `${back(`#topic/${course.id}/${topic.id}`, topic.title)}
    <div class="detail-title"><div><h1>${esc(topic.title)} · Set ${setIndex+1}</h1>
    <p>${words.length} kelime · ${course.label}</p></div></div>${modeButtons()}
    <section class="section"><div class="title-row"><h2>Setteki kelimeler</h2></div><div class="panel words">${rows(words,stats)}</div></section>
    <div class="set-nav">${setIndex?back(`#set/${course.id}/${topic.id}/${setIndex}`,'Önceki set'):'<span></span>'}
    ${setIndex+1<topic.sets.length?`<a class="link" href="#set/${course.id}/${topic.id}/${setIndex+2}">Sonraki set ${icon('right',17)}</a>`:''}</div>`;
}
export const filters = {all:'Tümü', saved:'Kaydedilenler', due:'Tekrar zamanı', new:'Yeni', seen:'Çalışılanlar'};
export const filtered = ctx => filterWords(ctx.course.words,ctx.stats,ctx.filter,ctx.category,ctx.query);
export function library(ctx) {
  const {course,filter,category,query}=ctx;
  return `<section class="library">
    <div class="controls">
      <label class="search">${icon('search')}<input type="search" aria-label="Kelime ara" placeholder="Almanca veya Türkçe ara" autocomplete="off" id="search" value="${esc(query)}"></label>
      <select aria-label="Konu seç" id="category"><option value="">Tüm konular</option>${course.topics.map(t=>`<option value="${esc(t.id)}" ${category===t.id?'selected':''}>${esc(t.title)}</option>`).join('')}</select>
    </div>
    <div class="chips" role="group" aria-label="Kelime filtresi">${Object.entries(filters).map(([id,text])=>
      `<button data-a="filter" data-id="${id}" aria-pressed="${filter===id}">${text}</button>`).join('')}
    </div><div id="results">${results(ctx)}</div></section>`;
}
export function results(ctx) {
  const words=filtered(ctx);
  return words.length?`<div class="title-row list-title"><strong role="status">${number(words.length)} kelime</strong>
    <button data-a="practice-list" class="primary small">Kartlarla çalış ${icon('right',17)}</button></div>
    <div class="panel words">${rows(words.slice(0,ctx.visible),ctx.stats)}</div>
    ${words.length>ctx.visible?`<button class="secondary more" data-a="more">Daha fazla göster ${icon('down',17)}</button>`:''}`:
    `<div class="empty panel">${badge(ctx.filter==='saved'?'save':'search')}<h2>${ctx.filter==='saved'?'Kaydedilen kelime bulunamadı':ctx.filter==='due'?'Bekleyen tekrar yok':'Kelime bulunamadı'}</h2>
    <button class="secondary" data-a="clear">Tüm kelimeleri göster</button></div>`;
}

export function dialogShell(title,body) {
  return `<header class="title-row"><h2 id="dialog-title">${esc(title)}</h2>${iconButton('close','close','Kapat')}</header>${body}`;
}

export function detail(ctx,w) {
  const c=ctx.stats.cards[w.id];
  return dialogShell(ctx.course.byTopic.get(w.category).title,`<div class="detail">
    <div class="title-row"><h3 lang="de">${esc(w.term)}</h3>${saveButton(w.id,ctx.stats)}</div>
    <p>${esc(w.tr)}</p>
    <div class="tags">${[w.grammar,w.register].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('')}</div>
    ${w.exampleDe?`<div class="examples"><strong lang="de">${esc(w.exampleDe)}</strong><p>${esc(w.exampleTr)}</p></div>`:''}
    ${['a1','a2'].includes(ctx.course.id)?`<p class="hint">${w.topic?esc(w.topic)+'<br>':''}Netzwerk Neu ${ctx.course.label} · PDF s. ${w.pdfPage}</p>`:''}
    ${w.hint?`<p class="hint">${esc(w.hint)}</p>`:''}
    <div class="title-row detail-bottom"><span>${icon('time',17)}Sonraki tekrar</span><strong>${c?formatDue(c):'Henüz çalışılmadı'}</strong></div>
    </div>`);
}

export function progressPage({course, stats}) {
  const now=new Date();
  const {due, fresh, upcoming, today}=queue(course,stats,now);
  const viewed=course.words.length-fresh.length;
  const reviews=Object.values(stats.cards).filter(c=>c.state===State.Review).length;
  const days=Array.from({length:7},(_,n)=>{
    const date=shift(now,n-6);
    return {label:date.toLocaleDateString('tr-TR',{weekday:'short'}),amount:stats.history[day(date)]?.unique || 0};
  });
  const max=Math.max(stats.goal,...days.map(d=>d.amount));
  const cards=[
    [viewed,'Çalışılan kelime','book'],[reviews,'Uzun vadeli tekrar','repeat'],
    [due.length,'Tekrar zamanı','time'],[stats.saved.length,'Kaydedilenler','save']
  ];
  return `<div class="metrics">${cards.map(([n,label,ico],i)=>`<article class="panel">${badge(ico,i)}<strong>${number(n)}</strong><small>${label}</small></article>`).join('')}</div>
    <section class="dashboard section"><div class="panel history">
      <div class="title-row"><h2>Son 7 gün</h2><small>Günlük kelime sayısı</small></div>
      <div class="bars">${days.map(d=>`<div><b>${d.amount}</b><i style="height:${Math.max(3,percent(d.amount,max))}%"></i><small>${d.label}</small></div>`).join('')}</div>
    </div>${goalPanel(stats,today,now)}</section>
    <section class="panel upcoming section">
      ${badge('time',2)}
      <div><h2>${due.length?due.length+' kelime hazır':'Akıllı tekrar'}</h2>
        <p>${due.length?'Süresi gelen kelimeler günlük çalışmanda ilk sırada.':upcoming.length?'Sonraki tekrar '+formatDue(stats.cards[upcoming[0].id]):'İlk kartını değerlendirince tekrar takvimin oluşacak.'}</p>
      </div>
      <button data-a="${due.length||fresh.length?'daily':'setup'}" data-id="cards" class="primary">Çalış ${icon('right',18)}</button>
    </section>
    <section class="section"><div class="title-row"><h2>Konu ilerlemesi</h2></div>
    <div class="panel progress-list">${course.topics.map(t=>{
      const n=t.words.filter(w=>stats.cards[w.id]).length;
      return `<a href="#topic/${course.id}/${t.id}"><strong>${esc(t.title)}</strong>${progress(n,t.words.length)}<span>${n} / ${t.words.length}</span>${icon('next',16)}</a>`;
    }).join('')}</div></section>`;
}
