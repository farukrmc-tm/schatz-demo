import {resume} from './learning.mjs';
import {fields,noun} from './vocab.mjs';
import {icon} from './icons.mjs';
import {labels, number, day, shift, streak, queue, percent, filterWords, isDue, skillLabels, keyFor, wasSeen} from './model.mjs';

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

export function modeButtons(plans) {
  return `<div class="title-row mode-title"><h2>Çalışma modları</h2><button class="link" data-a="settings">Ayarlar</button></div>
    <div class="modes">${Object.entries(modes).map(([id,[title]],i) =>{
      const {reason,description}=plans[id];
      return `<button class="mode" data-a="setup" data-id="${id}" ${reason?'disabled':''}>${badge(id,i)}<span><strong>${title}</strong><small>${reason||description}</small></span>${icon('next',17)}</button>`;
    }).join('')}</div>`;
}

function nav(active,id) {
  return `<nav class="navigation" aria-label="Ana menü">${[
    ['study','home','Çalış'], ['words','book','Kelimeler'], ['progress','chart','İlerleme']
  ].map(([page,name,label]) => `<a href="#${page}/${id}" ${active===page?'aria-current="page"':''}>${icon(name)}${label}</a>`).join('')}</nav>`;
}

export function shell({course,stats,view}, content) {
  const current = ['progress','words'].includes(view) ? view : 'study';
  const space=document.documentElement.dataset.skin==='uzay';
  const dark = document.documentElement.dataset.theme === 'dark';
  const days = streak(stats);
  return `<header class="site"><div class="wrap site-row">
    <a class="brand" href="#study/${course.id}"><img width="41" height="41" alt="" src="${space?'assets/pilot.svg':'assets/mark.svg'}">Schatz</a>
    ${nav(current,course.id)}
    <div class="tools">
      <a href="#progress/${course.id}" class="flame" aria-label="${days} günlük seri">${icon('flame',21)}${days}</a>
      <a class="icon-btn" href="#words/${course.id}/saved" aria-label="Kaydedilenler" title="Kaydedilenler">${icon('save')}</a>
      ${iconButton('theme',dark?'sun':'moon',dark?'Açık temaya geç':'Koyu temaya geç')}
    </div>
  </div></header>
  <main class="wrap main" id="main" data-view="${view}">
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
    <button data-a="upload" class="primary">Kelimelerimi ekle ${icon('right',18)}</button>
    </section>`;
}

const topicIcons = {graduate:'college', clock:'time',activity:'race',brain:'star',wallet:'cards',spark:'star',bolt:'race',chat:'book',briefcase:'test',scale:'college',train:'match',radio:'cards',chip:'test',compass:'target'};
function topicBadge(topic) {
  return badge(topicIcons[topic.icon] || topic.icon, [0,1,2,3,4,5][topic.index%6]);
}

const learnedCount=(words,stats)=>words.filter(w=>stats.learned?.[keyFor(w,'de')]).length;

export function topicList({course,stats}, all) {
  return `<section class="section"><div class="title-row"><h2>Konular</h2>
    ${course.topics.length>6?`<button data-a="all-topics" aria-expanded="${all}" class="link">${all?'Daha az göster':'Tümünü gör ('+course.topics.length+')'} ${icon(all?'down':'right',17)}</button>`:''}</div>
    <div class="topics">${course.topics.slice(0,all?undefined:6).map(t=>{
      const count=learnedCount(t.words,stats);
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
      <div><strong>${today} <span>/ ${stats.goal} <span>kelime</span></span></strong>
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
  const {today, daily, due, upcoming, fresh}=queue(course,stats,now);
  const review=daily.filter(i=>stats.cards[i.key]).length;
  const pending=resume(course,stats,now);
  const incomplete=!course.words.some(w=>w.tr);
  const edit=!pending && !daily.length && (!upcoming.length && !fresh.length || incomplete);
  const title=pending?'Kaldığın yerden':daily.length?review?'Tekrar zamanı':'Bugünün kelimeleri':edit?'Listeni tamamla':'Bugünlük tamam';
  const action=pending?'Devam et':daily.length?review?'Tekrarları çalış':'Çalışmaya başla':edit?'Listemi düzenle':'İlerlemeyi gör';
  const subtitle = [
    review && review+' tekrar',
    daily.length>review && (daily.length-review)+' yeni kelime'
  ].filter(Boolean).join(' · ');
  return `<div class="dashboard">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">${icon('star',16)} Akıllı tekrar</span>
        <h2>${title}</h2>
        <p>${pending?pending.items.length+' kart kaldı':daily.length?subtitle:edit?'Bu çalışma için eksik alanları ekle.':upcoming.length?'Sonraki tekrar '+formatDue(stats.cards[upcoming[0].key]):'Bugünkü sınıra ulaştın.'}</p>
        <button class="primary" data-a="${pending||daily.length?'daily':edit?'manage':'progress'}">${action} ${icon('right',19)}</button>
      </div>
      <img class="hero-art" src="${document.documentElement.dataset.skin==='uzay'?'assets/reader.svg':'assets/cards.svg'}" width="344" height="242" alt="">
    </section>${goalPanel(stats,today,now)}
  </div>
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
  const n=learnedCount(topic.words,stats), total=topic.words.length;
  return `<div class="unit-nav">${back('#study/'+course.id,course.label)}
    <a class="link" href="#words/${course.id}/all/${topic.id}">Kelimeleri gör ${icon('right',17)}</a></div>
    <header class="unit-title"><h1>${esc(topic.title)}</h1>
      <div class="unit-count"><span>${total} kelime · ${topic.sets.length} set</span>
        <strong>%${percent(n,total)}</strong></div>
      ${progress(n,total)}
    </header>
    <section aria-label="Kelime setleri" class="sets">
      ${topic.sets.map((words,i)=>{
        const count=learnedCount(words,stats), done=count===words.length;
        const started=count || words.some(w=>wasSeen(w,stats) || stats.ratings?.[w.id]);
        const state=done?'complete':started?'started':'new';
        const title='Set '+(i+1);
        return `<a class="set-row ${state}" href="#set/${course.id}/${topic.id}/${i+1}"
          aria-label="${title}, ${words.length} kelimeden ${count} öğrenildi${done?', tamamlandı':''}">
          <div><strong>${title}${done?icon('check',16):''}</strong><span>${count}/${words.length}</span></div>
          ${progress(count,words.length)}</a>`;
      }).join('')}
    </section>`;
}

export function rows(words,stats) {
  return words.map(w=>`<div class="word-row">
    <button data-a="word" data-id="${esc(w.id)}"><strong lang="de">${esc(w.term)}</strong><span>${esc(w.tr||'Anlam ekle')}</span></button>
    ${saveButton(w.id,stats)}</div>`).join('');
}

export function setPage({course,stats,topic,setIndex,plans,resume,moreOpen,extras,errors}) {
  const words=topic.sets[setIndex];
  return `${back(`#topic/${course.id}/${topic.id}`, topic.title)}
    <div class="detail-title"><div><h1>Set ${setIndex+1}</h1>
    <p>${words.length} kelime · ${course.label}</p></div></div>${modeButtons(plans)}
    ${resume?`<button class="panel resume-match" data-a="resume">
      ${badge('match',2)}<span><strong>Eşleştirmeye devam et</strong>
      <small>${resume.good} doğru · ${resume.wrong} hata</small></span>${icon('right',18)}</button>`:''}
    <details class="extras" ${moreOpen?'open':''}>
      <summary data-a="exercises">Diğer alıştırmalar ${icon('down',16)}</summary>
      <div class="goal-options">
        ${extras.map(({id,name,count})=>`<button data-a="drill" data-id="${id}" ${count?'':'disabled'}>${name}<small>${count?count+' uygun':'Bilgi eksik'}</small></button>`).join('')}
      </div>
      ${errors.length?`<button class="link" data-a="corrections">Hatalarımı çalış (${errors.length})</button>`:''}
    </details>
    <section class="section"><div class="title-row"><h2>Setteki kelimeler</h2></div><div class="panel words">${rows(words,stats)}</div></section>
    <div class="set-nav">${setIndex?back(`#set/${course.id}/${topic.id}/${setIndex}`,'Önceki set'):'<span></span>'}
    ${setIndex+1<topic.sets.length?`<a class="link" href="#set/${course.id}/${topic.id}/${setIndex+2}">Sonraki set ${icon('right',17)}</a>`:''}</div>`;
}
export const filters = {all:'Tümü', saved:'Kaydedilenler', due:'Tekrar zamanı', new:'Yeni', seen:'Çalışılanlar',missing:'Anlam eksik',archived:'Arşiv'};
export function filtered(ctx) {
  const {course,stats,filter,category,query,collection,levelTag,groupTag}=ctx;
  const words=filter==='archived'?course.all.filter(w=>w.archived):course.words;
  const c=stats.collections.find(c=>c.id===collection);
  return filterWords(words,stats,filter,category,query).filter(w=>
    (!c||c.ids.includes(w.id)) && (!levelTag||w.level===levelTag) && (!groupTag||w.group===groupTag));
}
function tagFilter(course,key,title,selected) {
  const tags=[...new Set(course.words.map(w=>w[key]).filter(Boolean))];
  return tags.length?`<select id="${key}Tag" aria-label="${title}"><option value="">${title}</option>
    ${tags.map(t=>`<option ${selected===t?'selected':''} value="${esc(t)}">${esc(t)}</option>`).join('')}</select>`:'';
}
export function library(ctx) {
  const {course,filter,category,query}=ctx;
  const active=[filter!=='all'&&filters[filter],course.byTopic.get(category)?.title,ctx.levelTag,ctx.groupTag,
    ctx.stats.collections.find(c=>c.id===ctx.collection)?.name].filter(Boolean);
  return `<section class="library">
    <label class="search">${icon('search')}<input type="search" aria-label="Kelime ara" placeholder="Almanca veya Türkçe ara" autocomplete="off" id="search" value="${esc(query)}"></label>
    <div class="utility add-bar">
      <button class="link" data-a="toggle-filters" aria-controls="filter-panel" aria-expanded="${!!ctx.filterOpen}">Filtreler${active.length?' ('+active.length+')':''} ${icon('down',16)}</button>
      <button class="link" data-a="add">${icon('pencil',16)} Kelime ekle</button>
      <button class="link" data-a="upload">İçe aktar</button>
    </div>
    ${active.length?`<div class="active-filters"><span>${active.map(esc).join(' · ')}</span>${iconButton('clear','close','Filtreleri temizle')}</div>`:''}
    <div id="filter-panel" ${ctx.filterOpen?'':'hidden'}>
    <div class="extra-filters">
      <select aria-label="Konu seç" id="category"><option value="">Tüm konular</option>${course.topics.map(t=>`<option value="${esc(t.id)}" ${category===t.id?'selected':''}>${esc(t.title)}</option>`).join('')}</select>
      ${ctx.stats.collections.length?`<select aria-label="Koleksiyon" id="collection"><option value="">Tüm koleksiyonlar</option>
      ${ctx.stats.collections.map(c=>`<option value="${c.id}" ${ctx.collection===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:''}
      ${ctx.collection?`<button data-a="collection" data-id="${esc(ctx.collection)}" class="link">Adını değiştir</button>`:''}
      ${tagFilter(course,'level','Tüm seviyeler',ctx.levelTag)}${tagFilter(course,'group','Tüm kategoriler',ctx.groupTag)}
    </div>
    <div class="chips" role="group" aria-label="Kelime filtresi">${Object.entries(filters)
      .filter(([id])=>id===filter || (id==='archived'?course.all.length>course.words.length:id!=='missing'||course.words.some(w=>!w.tr))).map(([id,text])=>
      `<button data-a="filter" data-id="${id}" aria-pressed="${filter===id}">${text}</button>`).join('')}
    </div>
    <button class="link" data-a="collection">Koleksiyon oluştur</button>
    </div><div id="results">${results(ctx)}</div></section>`;
}
export function results(ctx) {
  const words=filtered(ctx);
  return words.length?`<div class="title-row list-title"><strong role="status">${number(words.length)} kelime</strong>
    ${ctx.category?back('#topic/'+ctx.course.id+'/'+ctx.category,'Üniteye dön'):''}</div>
    <div class="panel words">${rows(words.slice(0,ctx.visible),ctx.stats)}</div>
    ${words.length>ctx.visible?`<button class="secondary more" data-a="more">Daha fazla göster ${icon('down',17)}</button>`:''}`:
    `<div class="empty panel">${badge(ctx.filter==='saved'?'save':'search')}<h2>${ctx.filter==='saved'?'Kaydedilen kelime bulunamadı':ctx.filter==='due'?'Bekleyen tekrar yok':'Kelime bulunamadı'}</h2>
    <button class="secondary" data-a="clear">Tüm kelimeleri göster</button></div>`;
}

export function dialogShell(title,body) {
  return `<header class="title-row"><h2 id="dialog-title">${esc(title)}</h2>${iconButton('close','close','Kapat')}</header>${body}`;
}

export function detail(ctx,w) {
  const times=Object.entries(skillLabels).map(([skill,label])=>[label,ctx.stats.cards[keyFor(w,skill)]]).filter(([,c])=>c);
  const data={...w,article:w.article||noun(w).article,plural:w.plural||noun(w).plural};
  const details=[...['article','plural','present','past','perfect','prefix','level','group','note','target','alternatives'].map(k=>[fields[k],data[k]]),...(w.extra||[])];
  return dialogShell(ctx.course.byTopic.get(w.category)?.title||ctx.course.label,`<div class="detail">
    <div class="title-row"><h3 lang="de">${esc(w.term)}</h3>${saveButton(w.id,ctx.stats)}</div>
    <p>${esc(w.tr||'Anlam eklenmedi')}</p>
    ${details.filter(([,v])=>v).map(([k,v])=>`<p><b>${esc(k)}</b> · ${esc(v)}</p>`).join('')}
    <div class="tags">${[w.grammar,w.register].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('')}</div>
    ${w.exampleDe||w.exampleTr?`<div class="examples">${w.exampleDe?`<strong lang="de">${esc(w.exampleDe)}</strong>`:''}${w.exampleTr?`<p>${esc(w.exampleTr)}</p>`:''}</div>`:''}
    ${w.pdfPage && ['a1','a2'].includes(ctx.course.id)?`<p class="hint">${w.topic?esc(w.topic)+'<br>':''}Netzwerk Neu ${ctx.course.label} · PDF s. ${w.pdfPage}</p>`:''}
    ${w.hint?`<p class="hint">${esc(w.hint)}</p>`:''}
    <div class="detail-bottom"><b>Sonraki tekrar</b>
      ${times.length?times.map(([label,c])=>`<p>${label} · ${formatDue(c)}</p>`).join(''):' · Henüz çalışılmadı'}</div>
    <button class="primary wide" data-a="edit" data-id="${esc(w.id)}">Düzenle</button>
    <div class="utility">${!ctx.stats.collections.length?`<button class="link" data-a="member" data-id="${esc(w.id)}">Koleksiyon oluştur</button>`:'<small>Koleksiyonları düzenleme ekranından seçebilirsin.</small>'}
      <button class="link" data-a="archive" data-id="${esc(w.id)}">${w.archived?'Geri yükle':'Arşivle'}</button></div>
    </div>`);
}

export function progressPage({course, stats}) {
  const now=new Date();
  const {due, upcoming, today,daily}=queue(course,stats,now);
  const viewed=course.words.filter(w=>wasSeen(w,stats)).length;
  const reviews=learnedCount(course.words,stats);
  const recall=Object.values(stats.history[day(now)]?.recall||{});
  const rate=items=>items.length?'%'+percent(items.filter(r=>r.success).length,items.length)+' ('+items.length+' kart)':'Henüz ölçülmedi';
  const practice=Object.values(stats.practice[day(now)]||{}).reduce((n,p)=>n+p.total,0);
  const calendar=new Map();
  for(const {key} of upcoming) {
    const date=new Date(stats.cards[key].due).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'});
    calendar.set(date,(calendar.get(date)||0)+1);
  }
  const days=Array.from({length:7},(_,n)=>{
    const date=shift(now,n-6);
    return {label:date.toLocaleDateString('tr-TR',{weekday:'short'}),amount:stats.history[day(date)]?.unique || 0};
  });
  const max=Math.max(stats.goal,...days.map(d=>d.amount));
  const cards=[
    [viewed,'Çalışılan kelime','book'],[reviews,'Öğrenilen','repeat'],
    [new Set(due.map(i=>i.id)).size,'Tekrar zamanı','time'],[stats.saved.length,'Kaydedilenler','save']
  ];
  return `<div class="metrics">${cards.map(([n,label,ico],i)=>`<article class="panel">${badge(ico,i)}<strong>${number(n)}</strong><small>${label}</small></article>`).join('')}</div>
    <section class="panel history report">
      <h2>Bugün · ${today} kelime</h2>
      <p>İlk denemede hatırlama · ${rate(recall)}</p>
      ${Object.entries(skillLabels).map(([skill,label])=>{
        const items=recall.filter(r=>r.skill===skill);
        return items.length?`<p>${label} · ${rate(items)}</p>`:'';
      }).join('')}
      <p>Serbest alıştırma · ${practice} yanıt</p>
      ${Object.keys(stats.legacyHistory||{}).length?`<details class="fold"><summary>Önceki sürümdeki çalışmalar</summary>
        ${Object.entries(stats.legacyHistory).sort().reverse().map(([date,h])=>`<p>${esc(date)} · ${esc(h.unique)} kelime · ${esc(h.total)} yanıt</p>`).join('')}
      </details>`:''}
      <small>Hatırlama oranı yalnızca vadesi gelen tekrar kartlarının ilk yanıtını sayar. Farklı bir günde başarılı tekrar yaptığın kelimeler öğrenilmiş sayılır.</small>
      ${calendar.size?`<h3>Yaklaşan tekrarlar · Tahmin</h3>${[...calendar].slice(0,7).map(([date,n])=>`<p>${date} · ${n} kart</p>`).join('')}`:''}
    </section>
    <section class="dashboard section"><div class="panel history">
      <div class="title-row"><h2>Son 7 gün</h2><small>Günlük kelime sayısı</small></div>
      ${days.some(d=>d.amount)?`<div class="bars">${days.map(d=>`<div><b>${d.amount}</b><i style="height:${percent(d.amount,max)}%"></i><small>${d.label}</small></div>`).join('')}</div>`:'<p>Bu hafta henüz planlı çalışma yok.</p>'}
    </div>${goalPanel(stats,today,now)}</section>
    <section class="panel upcoming section">
      ${badge('time',2)}
      <div><h2>${due.length?due.length+' kart hazır':'Akıllı tekrar'}</h2>
        <p>${due.length?'Süresi gelen kelimeler günlük çalışmanda ilk sırada.':upcoming.length?'Sonraki tekrar '+formatDue(stats.cards[upcoming[0].key]):'İlk kartını değerlendirince tekrar takvimin oluşacak.'}</p>
      </div>
      ${daily.length||stats.session?`<button data-a="daily" class="primary">Çalış ${icon('right',18)}</button>`:`<a class="link" href="#study/${course.id}">Konulara git ${icon('right',18)}</a>`}
    </section>
    <section class="section"><div class="title-row"><h2>Konu ilerlemesi</h2></div>
    <div class="panel progress-list">${course.topics.map(t=>{
      const n=learnedCount(t.words,stats);
      return `<a href="#topic/${course.id}/${t.id}"><strong>${esc(t.title)}</strong>${progress(n,t.words.length)}<span>${n} / ${t.words.length}</span>${icon('next',16)}</a>`;
    }).join('')}</div></section>`;
}
