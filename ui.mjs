import {icon} from './icons.mjs';
import {labels, number, day, shift, streak, queue, percent, filterWords, searchKey, isDue} from './model.mjs';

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

const shortName={cards:'Kartlar',test:'Test',match:'Eşleştir',race:'Yarış'};
const alternatives={cards:'Akıllı kartlar',test:'Karma test',match:'Süreli eşleştir'};
export function modeButtons(ctx,count) {
  const {reverse,shuffle,limit,options}=ctx;
  const limits=[10,20,40].filter(n=>n<count);
  const active=reverse || shuffle || limit!=='all';
  const modeButton=(id,alt=false)=>`<button class="mode mode-${id}" data-a="${alt?'alternate':'play'}" data-id="${id}"
    title="${alt?alternatives[id]:modes[id][0]}" aria-label="${alt?alternatives[id]:modes[id][0]}" ${id==='match'&&count<2?'disabled':''}>
      ${icon(id,20)}<span>${alt?alternatives[id]:shortName[id]}</span></button>`;
  return `<div class="mode-area">
    <div class="modes" role="group" aria-label="Listeden çalış">
      ${Object.keys(modes).map(id=>modeButton(id)).join('')}
      ${iconButton('options','filter','Çalışma ayarları',`aria-expanded="${!!options}" aria-controls="options" ${active?'data-custom="true"':''}`)}
    </div>
    <div class="panel settings" id="options" ${options?'':'hidden'}>
      <div class="title-row"><strong>Çalışma ayarları</strong>${iconButton('options','close','Ayarları kapat')}</div>
      <div class="settings-row">
        <label>Yön<select id="direction">
          <option value="de" ${!reverse?'selected':''}>Almanca → Türkçe</option>
          <option value="tr" ${reverse?'selected':''}>Türkçe → Almanca</option>
        </select></label>
        ${limits.length?`<label>Kelime sayısı<select id="limit">
          <option value="all" ${limit==='all'?'selected':''}>Tümü (${number(count)})</option>
          ${limits.map(n=>`<option value="${n}" ${limit===String(n)?'selected':''}>${n} kelime</option>`).join('')}
        </select></label>`:''}
        <label class="check-row"><input type="checkbox" id="shuffle" ${shuffle?'checked':''}>Karıştır</label>
      </div>
      <div class="extras">${Object.keys(alternatives).map(id=>modeButton(id,true)).join('')}</div>
    </div>
  </div>`;
}

function nav(active,id) {
  return `<nav class="navigation" aria-label="Ana menü">${[
    ['study','book','Çalış'], ['words','library','Kelimeler'], ['progress','chart','İlerleme']
  ].map(([page,name,label]) => `<a href="#${page}/${id}" ${active===page?'aria-current="page"':''}>${icon(name)}${label}</a>`).join('')}</nav>`;
}

export function switcher(course,view) {
  return `<nav aria-label="Seviye seç" class="switcher">
    ${Object.entries(labels).map(([id,label])=>`<a href="#${view}/${id}" ${course.id===id?'aria-current="page"':''}>${label}</a>`).join('')}
  </nav>`;
}

export function shell({course,stats,view},content) {
  const current=['progress','words'].includes(view)?view:'study';
  const dark=document.documentElement.dataset.theme==='dark';
  const total=stats.history[day()]?.unique || 0;
  const days=streak(stats);
  return `<header class="site"><div class="wrap site-row">
    <a class="brand" href="#study/${course.id}"><img width="38" height="38" alt="" src="assets/mark.svg">Schatz</a>
    ${nav(current,course.id)}
    <div class="tools">
      ${course.words.length?`<button data-a="daily" class="daily" aria-label="Günlük tekrar, ${total} / ${stats.goal} kelime" title="Günlük tekrarı başlat">
        <span class="mini-ring" style="--p:${percent(Math.min(stats.goal,total),stats.goal)}%">${icon(total>=stats.goal?'check':'play',13)}</span>
        <span class="daily-label">Günlük tekrar</span> <b>${total}/${stats.goal}</b>
      </button>`:''}
      <a href="#progress/${course.id}" class="flame" aria-label="${days} günlük seri" title="${days} günlük seri">${icon('flame',21)}${days}</a>
      <a class="icon-btn" href="#words/${course.id}/saved" aria-label="Kaydedilenler" title="Kaydedilenler">${icon('save')}</a>
      ${iconButton('theme',dark?'sun':'moon',dark?'Açık temaya geç':'Koyu temaya geç')}
    </div>
  </div></header>
  <main class="wrap main page-${current}" id="main">
    ${current!=='study'||!course.words.length?`<div class="course-line">
      <div class="heading">
        <h1>${current==='study'?course.label:current==='words'?'Kelimeler':'İlerleme'}</h1>
        <span>${current!=='study'?course.label+' · ':''}${number(course.words.length)} kelime</span>
      </div>
      ${switcher(course,current)}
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

export function formatDue(card) {
  if (!card) return 'Yeni';
  if (isDue(card)) return 'Şimdi';
  const when=new Date(card.due);
  const time=when.toLocaleTimeString('tr-TR',{hour:'2-digit', minute:'2-digit'});
  return (day(when)===day()?'bugün':when.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}))+' · '+time;
}

const units={
  a1:['4-2','3-2','4-4','2-1','3-1','3-5','4-7','2-3','3-4','1-2','3-3','4-5'],
  a2:['3-1','1-1','4-8','2-5','4-1','3-2','4-4','1-2','2-4','5-2','3-4','3-5']
};
const artId=(course,topic)=>course.id==='testdaf'?topic.id.replace('.','-'):units[course.id]?.[topic.index];
const topicName=t=>t.title.replace(/^Ünite \d+\s*·\s*/,'');
const topicLabel=course=>course.id==='testdaf'?'Konu':'Ünite';
const topicsLabel=course=>course.id==='testdaf'?'Konular':'Üniteler';
const padded=n=>String(n).padStart(2,'0');
const setPath=(course,t,n)=>`#set/${course.id}/${t.id}/${n}`;

export function topicList({course,topic,stats},query='') {
  const q=searchKey(query);
  const topics=course.topics.filter(t=>!q || searchKey([t.title,t.de,t.index+1].join(' ')).includes(q));
  return topics.map(t=>{
    const done=t.words.every(w=>stats.cards[w.id]);
    return `<a class="topic" href="${setPath(course,t,1)}" ${topic===t?'aria-current="true"':''}>
      <span class="ordinal">${done?icon('check',16):padded(t.index+1)}</span>
      <span>${esc(topicName(t))}</span><small>${t.words.length}</small>
    </a>`;
  }).join('') || `<p class="no-topics">${topicLabel(course)} bulunamadı.</p>`;
}
export function topicPicker(ctx,mobile=false) {
  const {course}=ctx;
  return `<div class="picker">
    ${mobile?'':`<div class="rail-label"><h2>${topicsLabel(course)}</h2><small>${course.topics.length}</small></div>`}
    <label class="search">${icon('search',18)}
      <input type="search" id="${mobile?'find-topic':'topic-search'}" aria-label="${topicLabel(course)} ara" placeholder="${topicLabel(course)} ara">
    </label>
    <nav class="topic-list" aria-label="${topicsLabel(course)}">${topicList(ctx)}</nav>
  </div>`;
}
function setStrip({course,topic,setIndex}) {
  const active=i=>setIndex===i?'aria-current="page"':'';
  return `<nav class="set-strip" aria-label="Kelime setleri">
    ${topic.sets.map((words,i)=>`<a class="set-row" href="${setPath(course,topic,i+1)}" ${active(i)}
      aria-label="Set ${i+1}, ${words.length} kelime">Set ${i+1}</a>`).join('')}
    <a href="#topic/${course.id}/${topic.id}" ${active(-1)}>Tümü</a>
  </nav>`;
}
function chapter({course,topic,stats}) {
  const count=topic.words.filter(w=>stats.cards[w.id]).length;
  const pic=artId(course,topic);
  return `<div class="chapter">
    <div class="chapter-copy">
      <div class="eyebrow">${course.label} <i></i> ${topicLabel(course)} ${padded(topic.index+1)}</div>
      <h1>${esc(topicName(topic))}</h1>
      <div class="chapter-meta">${topic.words.length} kelime <i></i> ${topic.sets.length} set
        ${count?`<span>${icon('check',14)} ${count} çalışıldı</span>`:''}
      </div>
    </div>
    <div class="chapter-art" aria-hidden="true">
      <div class="orbit"></div>${icon('star',20)}${icon('star',12)}
      <img src="${pic?'assets/topics/'+pic+'.webp':'assets/cards.svg'}" alt="" width="180" height="135">
    </div>
  </div>`;
}

export function studyPage(ctx) {
  const {course,topic,setIndex,stats,resume}=ctx;
  const words=setIndex<0?topic.words:topic.sets[setIndex];
  const next=setIndex+1<topic.sets.length && setIndex>=0?setPath(course,topic,setIndex+2):
    course.topics[topic.index+1]?setPath(course,course.topics[topic.index+1],1):'';
  return `<div class="workspace">
    <aside class="rail">
      ${switcher(course,'study')}
      <button class="pick-topic" data-a="topics">${icon('library',18)}${topicsLabel(course)}${icon('down',15)}</button>
      ${topicPicker(ctx)}
    </aside>
    <section class="lesson">
      ${chapter(ctx)}
      ${setStrip(ctx)}
      ${resume?`<button class="resume-match" data-a="resume">
        ${icon('play',15)}<span>Eşleştirmeye devam et <small>${esc(resume.name)}</small></span>${icon('right',16)}</button>`:''}
      ${modeButtons(ctx,words.length)}
      ${wordList(ctx,words)}
      <div class="set-nav">
        ${setIndex>0?back(setPath(course,topic,setIndex),'Önceki set'):'<span></span>'}
        ${next?`<a class="link" href="${next}">${next.startsWith('#set/'+course.id+'/'+topic.id+'/')?'Sonraki set':'Sonraki '+topicLabel(course).toLocaleLowerCase('tr')} ${icon('right',16)}</a>`:''}
      </div>
    </section>
  </div>`;
}

function languageTitle(language,label,hiddenSide) {
  return `<button data-a="hide-language" data-id="${language}" title="${label} sütununu ${hiddenSide===language?'göster':'gizle'}" aria-pressed="${hiddenSide===language}">
    <span class="flag ${language}" aria-hidden="true"></span>${label}${icon(hiddenSide===language?'eyeOff':'eye',16)}
  </button>`;
}
export function wordList({stats,hiddenSide},words,total=words.length) {
  return `<div class="panel words">
    <div class="word-head">
      <span class="row-no">#</span>
      ${languageTitle('de','Almanca',hiddenSide)}
      ${languageTitle('tr','Türkçe',hiddenSide)}
      <small role="status" data-count="${number(total)}">${number(total)} kelime</small>
    </div>
    ${words.map((w,i)=>{
      const seen=stats.cards[w.id];
      const cell=(lang,txt)=>hiddenSide===lang?
        `<button class="reveal-cell" data-a="reveal" data-id="${esc(w.id)}" aria-label="${i+1}. kelimenin ${lang==='de'?'Almancasını':'Türkçesini'} göster">${icon('eye',15)} Göster</button>`:
        wordCell(w,lang,txt);
      return `<div class="word-row">
        <span class="row-no ${seen?'seen':''}" ${seen?'title="Çalışıldı"':''}>${seen?icon('check',16):padded(i+1)}</span>
        ${cell('de',w.term)}${cell('tr',w.tr)}
        ${saveButton(w.id,stats)}
      </div>`;
    }).join('')}
  </div>`;
}
export function wordCell(w,lang,txt=lang==='de'?w.term:w.tr) {
  return `<button class="word-cell" data-a="word" lang="${lang}" data-id="${esc(w.id)}">${esc(txt)}</button>`;
}

export const filters = {all:'Tümü', saved:'Kaydedilenler', due:'Tekrar zamanı', new:'Yeni', seen:'Çalışılanlar'};
export const filtered = ctx => filterWords(ctx.course.words,ctx.stats,ctx.filter,ctx.category,ctx.query);
export function library(ctx) {
  const {course,filter,category,query}=ctx;
  return `<section class="library">
    <div class="controls">
      <label class="search">${icon('search')}<input type="search" aria-label="Kelime ara" placeholder="Almanca veya Türkçe ara" autocomplete="off" id="search" value="${esc(query)}"></label>
      <select aria-label="Konu seç" id="category"><option value="">Tüm ${topicsLabel(course).toLocaleLowerCase('tr')}</option>${course.topics.map(t=>`<option value="${esc(t.id)}" ${category===t.id?'selected':''}>${esc(t.title)}</option>`).join('')}</select>
    </div>
    <div class="chips" role="group" aria-label="Kelime filtresi">${Object.entries(filters).map(([id,text])=>
      `<button data-a="filter" data-id="${id}" aria-pressed="${filter===id}">${text}</button>`).join('')}
    </div><div id="results">${results(ctx)}</div></section>`;
}
export function results(ctx) {
  const words=filtered(ctx);
  return words.length?`${modeButtons(ctx,words.length)}
    ${wordList(ctx,words.slice(0,ctx.visible),words.length)}
    ${words.length>ctx.visible?`<button class="secondary more" data-a="more">Daha fazla göster ${icon('down',17)}</button>`:''}`:
    `<div class="empty panel">${badge(ctx.filter==='saved'?'save':'search')}<h2>${ctx.filter==='saved'?'Kaydedilen kelime bulunamadı':ctx.filter==='due'?'Bekleyen tekrar yok':'Kelime bulunamadı'}</h2>
    <button class="secondary" data-a="clear">Tüm kelimeleri göster</button></div>`;
}
export function dialogShell(title,body) {
  return `<header class="title-row"><h2 id="dialog-title">${esc(title)}</h2>${iconButton('close','close','Kapat')}</header>${body}`;
}

export function detail(ctx,w) {
  const c=ctx.stats.cards[w.id];
  const group=ctx.course.byTopic.get(w.category);
  const set=group.sets.findIndex(words=>words.includes(w))+1;
  return dialogShell(group.title,`<div class="detail">
    <div class="title-row"><h3 lang="de">${esc(w.term)}</h3>${saveButton(w.id,ctx.stats)}</div>
    <p>${esc(w.tr)}</p>
    <div class="tags">${[w.grammar,w.register].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('')}</div>
    ${w.exampleDe?`<div class="examples"><strong lang="de">${esc(w.exampleDe)}</strong><p>${esc(w.exampleTr)}</p></div>`:''}
    ${['a1','a2'].includes(ctx.course.id)?`<p class="hint">${w.topic?esc(w.topic)+'<br>':''}Netzwerk Neu ${ctx.course.label} · PDF s. ${w.pdfPage}</p>`:''}
    ${w.hint?`<p class="hint">${esc(w.hint)}</p>`:''}
    <div class="title-row detail-bottom"><span>${icon('time',17)}Sonraki tekrar</span><strong>${c?formatDue(c):'Henüz çalışılmadı'}</strong></div>
    ${ctx.view==='words'?`<a class="secondary wide" href="${setPath(ctx.course,group,set)}">Seti aç · ${set} ${icon('right',16)}</a>`:''}
    </div>`);
}

export function progressPage({course, stats}) {
  const now=new Date();
  const {due, fresh, upcoming, today}=queue(course,stats,now);
  const viewed=course.words.length-fresh.length;
  const days=Array.from({length:7},(_,n)=>{
    const date=shift(now,n-6);
    return {label:date.toLocaleDateString('tr-TR',{weekday:'short'}),amount:stats.history[day(date)]?.unique || 0};
  });
  const max=Math.max(stats.goal,...days.map(d=>d.amount));
  const cards=[
    [viewed,'Çalışılan kelime','book','seen'],[fresh.length,'Yeni kelime','star','new'],
    [due.length,'Tekrar zamanı','time','due'],[stats.saved.length,'Kaydedilenler','save','saved']
  ];
  return `<div class="metrics">${cards.map(([n,label,ico,key],i)=>`<a href="#words/${course.id}/${key}" class="panel">${badge(ico,i)}<div><strong>${number(n)}</strong><small>${label}</small></div>${icon('next',16)}</a>`).join('')}</div>
    <section class="dashboard section"><div class="panel history">
      <div class="title-row"><h2>Son 7 gün</h2><small>Günlük kelime sayısı</small></div>
      <div class="bars">${days.map(d=>`<div><b>${d.amount}</b><i style="height:${Math.max(3,percent(d.amount,max))}%"></i><small>${d.label}</small></div>`).join('')}</div>
    </div>${goalPanel(stats,today,now)}</section>
    <section class="panel upcoming section">
      ${badge('time',2)}
      <div><h2>${due.length?due.length+' kelime hazır':'Akıllı tekrar'}</h2>
        <p>${due.length?'Süresi gelen kelimeler günlük çalışmanda ilk sırada.':upcoming.length?'Sonraki tekrar '+formatDue(stats.cards[upcoming[0].id]):'İlk kartını değerlendirince tekrar takvimin oluşacak.'}</p>
      </div>
      ${due.length||fresh.length?`<button data-a="daily" class="primary">Çalış ${icon('right',18)}</button>`:`<a class="primary" href="#study/${course.id}">Setlere dön</a>`}
    </section>
    <section class="section"><div class="title-row"><h2>Konu ilerlemesi</h2></div>
    <div class="panel progress-list">${course.topics.map(t=>{
      const n=t.words.filter(w=>stats.cards[w.id]).length;
      return `<a href="#topic/${course.id}/${t.id}"><strong>${esc(t.title)}</strong>${progress(n,t.words.length)}<span>${n} / ${t.words.length}</span>${icon('next',16)}</a>`;
    }).join('')}</div></section>`;
}
