import {buildParts,groupProgress,courseHome,coursePath,courseTopics} from './journey-ui.mjs?v=48';
import {createLearningRound,takeLearningWord,recordLearningAnswer,lessonShareText} from './study.mjs?v=48';
import {CloudProgress,seedOperations,applyOperation} from './sync.mjs?v=38';
import {normalize,shuffle,shuffleMatchColumns,displayTerm,makeDeck,nextMatchId,makeQuestion,dayKey,getStreak,newProgress,recordAnswer,buildLessons,lessonProgress,curriculumState,lessonRoute,resolveLessonRoute} from './core.mjs?v=38';
import {ratingLabels,ratingSummary,focusIds,reviewQueue} from './practice.mjs?v=48';
import {offlineSupported,offlineAccount,forgetOfflineAccount,rememberOfflineAccount,validDownloads,downloadEverything,removeEverything,downloadChapter,removeDownload,chapterKey,loadCatalogs} from './offline.mjs?v=48';
const paths={
 edit:'m16 3 5 5-12 12-6 1 1-6ZM14 5l5 5',
 moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',
 lock:'M5 10h14v11H5ZM8 10V6a4 4 0 0 1 8 0v4m-4 5v2',
 star:'m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 book:'M12 5v16M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 1Z',
 bookmark:'M6 3h12v18l-6-4-6 4Z',
 chart:'M4 3v18h17M8 16v-5m5 5V7m5 9V4',
 arrow:'M5 12h14m-5-5 5 5-5 5',back:'M19 12H5m5-5-5 5 5 5',chevron:'m9 5 7 7-7 7',
 search:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8m-2-5h4l1 3 3 1 3 2v6l-3 2-3 1-1 3h-4l-1-3-3-1-3-2V9l3-2 3-1Z',
 close:'m6 6 12 12M6 18 18 6',check:'m5 12 4 4L19 6',
 flame:'M13 2s1 6-3 8c0-3-2-4-2-4S2 12 5 18a8 8 0 0 0 14-1c2-5-2-9-6-15Z',
 spark:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z',
 bolt:'m13 2-9 12h7l-1 8 10-13h-8Z',
 match:'M3 3h7v7H3ZM14 14h7v7h-7ZM14 6h7m-3-3 3 3-3 3M10 18H3m3-3-3 3 3 3',
 test:'M8 3h12v18H4V7m0 0 4-4v4H4m5 4h6m-6 4h6m-6 3h4',
 school:'m2 10 10-7 10 7M4 9v12h16V9M9 21v-7h6v7M9 9h6',
 graduate:'m2 8 10-5 10 5-10 5Zm3 3v6c3 4 11 4 14 0v-6m3-3v9',
 flask:'M9 3h6M10 3v7L4 19c-1 2 1 3 2 3h12c1 0 3-1 2-3l-6-9V3M7 15h10m-5 2v.1',
 leaf:'M20 3C8 1 2 7 4 15c5 9 19 6 16-12ZM4 21 16 9m-8 8v-5m4 1h4',
 heart:'M20 4c-4-3-8 1-8 3C10 0 0 3 3 10c2 5 9 11 9 11s7-6 9-11c1-3 1-4-1-6Z',
 health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
 activity:'M2 12h5l3-9 4 18 3-9h5',
 brain:'M12 3v18M8 3C4 2 3 5 4 8c-5 2-3 8 0 8-1 5 6 7 8 3m4-16c4-1 5 2 4 5 5 2 3 8 0 8 1 5-6 7-8 3M4 8l4 2m12-2-4 2M5 16l3-3m11 3-3-3',
 people:'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M2 21v-3a7 7 0 0 1 14 0v3M17 3a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 5v2',
 briefcase:'M8 7V3h8v4M3 7h18v14H3Zm0 5c6 4 12 4 18 0m-9 0v4',
 wallet:'M3 6V4h15v4M3 8h18v13H3V8Zm18 5h-6v5h6m-3-3v.1',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
 chat:'M3 3h18v14H9l-6 4ZM7 8h10M7 12h6',
 train:'M5 3h14v14H5ZM5 10h14M9 3v7m6-7v7M7 21l2-4m8 4-2-4M8 14h1m6 0h1',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0m-5-5-3 7-7 3 3-7Z',
 chip:'M6 6h12v12H6Zm4 4h4v4h-4M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4',
 radio:'M3 8h18v13H3Zm0 0 15-6M7 13a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0h4m-4 4h4',
 scale:'M12 2v19m-6 0h12M3 6h18M6 6l-4 9h8ZM18 6l-4 9h8Z',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
 target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-1 0h-4m5 1v4',
 trophy:'M7 3h10v8a5 5 0 0 1-10 0ZM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4m-5 4v5m-4 0h8',
 cards:'m5 5 2-3 15 5-4 13-3-1M2 7h13v15H2Z',
 download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
 upload:'M12 16V4m-5 5 5-5 5 5M3 16v5h18v-5',
 infinity:'M12 12C4-2-4 15 5 17c4 1 6-4 7-5 8-14 16 3 7 5-4 1-6-4-7-5',
 pause:'M8 5v14M16 5v14', info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.1',
 share:'M12 16V3m-4 4 4-4 4 4M5 10H3v11h18V10h-2',
 expand:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
 reset:'M3 10a9 9 0 1 1 1 7M3 3v7h7'
};
const icon=(name,cls='')=>`<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.spark}"/></svg>`;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Keep raw terms for answers, sharing and accessible labels; color only displayed German text.
function germanText(value){
 const tokens=String(value??'').split(/([\p{L}\p{M}\p{N}_]+)/u);
 return `<span class="german-text">${tokens.map(token=>{const article=token.toLocaleLowerCase('de-DE');return ['der','die','das'].includes(article)?`<span class="article article-${article}">${escape(token)}</span>`:escape(token);}).join('')}</span>`;
}
const fmt=n=>Number(n).toLocaleString('tr-TR');
const KEY='wortatlas-progress-v1';
let downloads={},downloading=null,offlineCatalog=false;
let activeSet=null,setCardIndex=0,setCardFlipped=false,testDirection='de-tr';
let courses=[],activeCourse='testdaf',allLessons=[];
let downloadQuery='';
let lastPaintKey='',screenDirection='forward',recentCompletedSet=null;
const viewScroll=new Map();
const screenKey=()=>activeCourse+':'+(view==='part'?`part:${pathSource}`:view==='path'?`path:${pathSource}:${pathUnit}`:view==='set'?`set:${activeSet}`:view);
function animateIn(selector,kind='forward'){
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 document.querySelectorAll(selector).forEach((el,i)=>el.animate?.([
  {opacity:0,transform:kind==='back'?'translateX(-14px)':kind==='question'?'translateX(20px)':kind==='set'?'translateY(12px) scale(.98)':'translateY(12px)'},
  {opacity:1,transform:'none'}
 ],{duration:kind==='set'?320:240,delay:i*25,easing:'cubic-bezier(.22,.68,.2,1)',fill:'backwards'}));
}
function paintScreen(html,key,kind='forward'){
 const previous=lastPaintKey;root.innerHTML=html;lastPaintKey=key;
 if(previous===key)return;
 const question=key.startsWith('question:')&&previous.split(':').slice(0,3).join(':')===key.split(':').slice(0,3).join(':');
 animateIn(question?'.test-card, .test-options':key.startsWith('flash:')?'.flash-scene':'.page-content, .session',question?'question':kind);
}
function rememberScroll(){viewScroll.set(screenKey(),window.scrollY||0);}

let lastSets={};try{lastSets=JSON.parse(localStorage.getItem('wortatlas-last-sets')||'{}');}catch{}
const courseLabel=()=>courses.find(course=>course.id===activeCourse).label;
const courseViews=['learn','words','topics','progress'];
let lessons=[],parts=[],pathSource=null,pathUnit=null,cloud=null,account=null,syncState='connecting',syncPending=0,ready=false;
let DATA,byId,byCategory,progress,view='learn',category=null,filterGroup='all',query='',sort='source',wordFilter='all',visible=40,session=null,config=null,toastTimer,lastFocus;
const root=document.querySelector('#app'),modalRoot=document.querySelector('#modal-root');
const GROUPS=[['all','Tüm konular'],['egitim','Eğitim'],['insan','İnsan'],['yasam','Günlük yaşam'],['toplum','Toplum'],['doga','Doğa']];
const palette=[['#edf1e5','#8c9f69'],['#f3eee3','#b39968'],['#eeebf6','#9b88bb'],['#e8f0eb','#87a18c'],['#f7eae5','#c69a87'],['#e9eef6','#91a5be']];
function cleanProgress(input){const base={...newProgress(),...input,settings:{...newProgress().settings,...input?.settings}};const wordIds=byId,setIds=new Set(allLessons.map(l=>l.id));base.words=Object.fromEntries(Object.entries(base.words||{}).filter(([id])=>wordIds.has(id)));base.favorites=[...new Set((base.favorites||[]).filter(id=>wordIds.has(id)))];base.ratings=Object.fromEntries(Object.entries(base.ratings||{}).filter(([id,value])=>wordIds.has(id)&&Object.hasOwn(ratingLabels,value)));base.completedSets=Object.fromEntries(Object.entries(base.completedSets||{}).filter(([id,value])=>setIds.has(id)&&value===true));base._favorites=Object.fromEntries(Object.entries(base._favorites||{}).filter(([id])=>wordIds.has(id)));base._clocks=Object.fromEntries(Object.entries(base._clocks||{}).filter(([key])=>{const word=key.match(/^(?:rating|fav):(.+)$/);const set=key.match(/^set:(.+)$/);return (!word||wordIds.has(word[1]))&&(!set||setIds.has(set[1]));}));if(base.matchSession){const ids=base.matchSession.ids?.filter(id=>wordIds.has(id))||[];base.matchSession=ids.length?{...base.matchSession,ids,target:0}:null;}base.xp=0;return base;}
function loadProgress(){try{const obj=JSON.parse(localStorage.getItem(KEY));if(obj?.version===1&&obj.words&&obj.days&&Array.isArray(obj.favorites))return {...newProgress(),...obj,settings:{...newProgress().settings,...obj.settings}};}catch{}return newProgress();}
let storageWarning=false;
function persist(){try{localStorage.setItem(account?KEY+':'+account.id:KEY,JSON.stringify(progress));}catch{if(!storageWarning){storageWarning=true;toast('Cihaz kaydı kullanılamıyor. Hesap kaydının durumunu Ayarlar’dan kontrol edebilirsin.');}}}
function toast(text){clearTimeout(toastTimer);const el=document.querySelector('#toast');el.textContent=text;el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),3300);}
function stat(id){return progress.words[id]||{correct:0,wrong:0,match:0,test:0};}
function counts(){return Object.fromEntries(Object.entries(progress.words).map(([id,w])=>[id,w.match||0]));}
function favorite(id){return progress.favorites.includes(id);}
function todayCount(){return progress.days[dayKey()]||0;}
function known(){return DATA.words.filter(w=>stat(w.id).match>=15).length;}
function studied(){return DATA.words.filter(w=>stat(w.id).correct+stat(w.id).wrong>0).length;}
function catPct(id){const words=DATA.words.filter(w=>w.category===id);return Math.round(words.filter(w=>stat(w.id).match>=15).length/words.length*100);}
let audioCtx;
function sound(ok){if(!progress.settings.sound)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.setValueAtTime(ok?660:220,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(ok?990:150,audioCtx.currentTime+.13);g.gain.setValueAtTime(.05,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.2);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.2);}catch{}}
function navItem(key,name,ico){return `<button data-action="nav" data-view="${key}" aria-label="${name}" class="${view===key||(key==='learn'&&['part','path','set'].includes(view))||(key==='words'&&['topics','category'].includes(view))?'active':''}" ${view===key?'aria-current="page"':''}>${icon(ico)}<span>${name}</span></button>`;}
function brand(){return `<img class="schatz-logo" src="./schatz-logo.png" alt="Schatz" width="170" height="78">`;}
function shell(content){return `<div class="wrap ${view==='set'?'set-view':['learn','part','path'].includes(view)?'course-view':''}"><aside class="sidebar"><a class="brand" href="#learn" aria-label="Schatz ana sayfa">${brand()}</a><div class="brand-caption">${courseLabel()} kelime atölyen</div><nav class="nav-list" aria-label="Ana menü">${navItem('learn','Çalışma alanım','home')}${navItem('words','Kelime koleksiyonu','book')}${navItem('progress','İlerlemem','chart')}</nav><div class="side-note"><span class="de-flag"></span><strong>Almanca · Türkçe</strong><small>Kendi hızında öğren.</small></div><div class="side-bottom row between"><div class="row"><div class="avatar">S</div><div><strong>Misafir</strong><div class="muted" style="font-size:10px;margin-top:4px">Kişisel çalışma alanın</div></div></div><button data-action="settings" aria-label="Ayarlar">${icon('settings')}</button></div></aside><main class="main"><header class="topbar"><div class="breadcrumb">Çalışma alanım ${icon('chevron')} <strong>${{learn:'Genel bakış',part:parts.find(p=>p.id===pathSource)?.title||'Konular',path:(courseLabel())+' öğrenme yolu',set:'Çalışma seti',words:'Kelime koleksiyonu',topics:'Konular',category:'Konu detayı',saved:'Kaydettiklerim',progress:'İlerlemem'}[view]}</strong></div><a class="brand mobile-brand" href="#learn">${brand()}</a><div class="top-actions"><div class="language-pill"><span class="de-flag"></span>Almanca <span class="muted">/</span> Türkçe</div><button class="icon-btn" data-action="settings" aria-label="Ayarlar">${icon('settings')}</button><div class="avatar">S</div></div></header>${offlineBanner()}<div class="page-content">${content}</div></main></div><nav class="bottom-nav" aria-label="Alt menü">${navItem('learn','Öğren','home')}${navItem('words','Kelimeler','book')}${navItem('progress','İlerleme','chart')}</nav>`;}
function categorySymbol(c,index){const p=palette[index%palette.length];return `<div class="topic-symbol" style="--tint:${p[0]};--accent:${p[1]}">${icon(c.icon)}</div>`;}
function resumeBanner(){const saved=progress.matchSession;if(!saved?.ids?.some(id=>byId.has(id)))return '';return `<div class="resume-banner">${icon('pause')}<span>Eşleştirme çalışman seni bekliyor.</span><button data-action="resume">Devam et ${icon('arrow')}</button></div>`;}
// Keep the original TestDaF catalog and IDs intact, even on a level with no words yet.
function setCatalogs(testdaf){
 const levels=['A1','A2','B1','B2'].map(label=>({
  id:label.toLowerCase(),label,data:{sources:[],categories:[],words:[]}
 }));
 courses=[...levels,{id:'testdaf',label:'TestDaF',data:testdaf}].map(course=>{
  const lessons=buildLessons(course.data.words);
  return {...course,lessons,parts:buildParts(course.data,lessons)};
 });
 allLessons=courses.flatMap(c=>c.lessons);
 byId=new Map(courses.flatMap(c=>c.data.words.map(w=>[w.id,w])));
 byCategory=new Map(courses.flatMap(c=>c.data.categories.map(cat=>[cat.id,cat])));
}
function selectCourse(id){
 const course=courses.find(c=>c.id===id);if(!course||DATA===course.data)return;
 const changed=!DATA||activeCourse!==id;
 activeCourse=id;DATA=course.data;lessons=course.lessons;parts=course.parts;
 if(!changed)return;
 activeSet=null;setCardIndex=0;setCardFlipped=false;pathSource=null;pathUnit=null;category=null;filterGroup='all';query='';
 try{localStorage.setItem('wortatlas-course',id);}catch{}
}
function coursePicker(){
 return `<div class="level-picker" role="group" aria-label="Almanca bölümü seç">
  ${courses.map(({id,label})=>`<button type="button" data-action="course" data-id="${id}" aria-pressed="${activeCourse===id}">${label}</button>`).join('')}
 </div>`;
}
function emptyCourse(){
 const heading=view==='learn'?'h2':'h1';
 return `<section class="level-empty">
  <span class="level-symbol">${icon(view==='progress'?'chart':'book')}</span>
  <${heading}>${courseLabel()} kelimeleri henüz eklenmedi.</${heading}>
  <p>${view==='progress'?'Bu bölümde çalışmaya başladığında ilerlemen burada görünecek.':'Kelime setleri eklendiğinde burada çalışabileceksin.'}</p>
  <button class="primary" data-action="course" data-id="testdaf">TestDaF’a geç ${icon('arrow')}</button>
 </section>`;
}
function partForLesson(lesson){return parts.find(p=>p.lessons.some(l=>l.id===lesson?.id));}
function courseState(){return curriculumState(lessons,progress);}
function adjacentLesson(l,direction=1){return l?lessons[lessons.indexOf(l)+direction]||null:null;}
function rememberSet(l){lastSets[activeCourse]=l.id;try{localStorage.setItem('wortatlas-last-sets',JSON.stringify(lastSets));}catch{}}
function isUnlocked(lesson){return !!lesson&&courseState().byId.get(lesson.id)?.unlocked===true;}
function allowedWordIds(){return new Set(courseState().entries.filter(e=>e.unlocked).flatMap(e=>e.lesson.ids));}
function setTitle(l){return `${byCategory.get(l.category).title} · Set ${l.setNumber}`;}
function pathSelection(){
 const state=courseState(),current=state.current;
 let part=parts.find(p=>p.id===pathSource)||parts.find(p=>p.units.some(u=>u.id===pathUnit))||partForLesson(current);
 if(!groupProgress(part,state).unlocked)part=partForLesson(current);
 let unit=part.units.find(u=>u.id===pathUnit&&groupProgress(u,state).unlocked);
 if(!unit)unit=part.units.find(u=>groupProgress(u,state).unlocked&&!groupProgress(u,state).complete)||part.units[0];
 pathSource=part.id;pathUnit=unit.id;return {part,unit,state};
}
function reviewWords(){return poolFor('all').filter(w=>progress.ratings?.[w.id]!=='known'&&(progress.ratings?.[w.id]==='repeat'||progress.ratings?.[w.id]==='unsure'||stat(w.id).wrong>0)).sort((a,b)=>({repeat:0,unsure:1}[progress.ratings?.[a.id]]??2)-({repeat:0,unsure:1}[progress.ratings?.[b.id]]??2));}
function home(){
 const last=lessons.find(l=>l.id===lastSets[activeCourse]);
 const content=lessons.length?courseHome({
  label:courseLabel(),parts,state:courseState(),icon,sync:syncBadge(),
  reviewCount:reviewWords().length,wordCount:fmt(DATA.words.length),topicCount:DATA.categories.length,
  recent:last&&isUnlocked(last)?{id:last.id,title:setTitle(last)}:null
 }):emptyCourse();
 return `<section class="course-home atelier-home">
  <header class="atelier-mast"><div><span class="eyebrow">MERHABA, FARUK</span><h1>Almanca kelime atölyen.</h1></div>
   <button class="icon-btn" data-action="settings" aria-label="Ayarlar">${icon('settings')}</button>
  </header>
  ${coursePicker()}${content}
 </section>`;
}
function pathPage(){const selected=pathSelection(),html=coursePath({label:courseLabel(),...selected,icon,words:DATA.words,recent:lastSets[activeCourse]})+offlineUnitButton();recentCompletedSet=null;return html;}
function partPage(){const part=parts.find(p=>p.id===pathSource)||partForLesson(courseState().current);return courseTopics({label:courseLabel(),part,state:courseState(),icon});}
function openPart(id){navigate('part',id);}
function openUnit(id){const unit=parts.flatMap(p=>p.units).find(u=>u.id===id);if(!unit||!groupProgress(unit,courseState()).unlocked){toast('Önce bir önceki üniteyi tamamla.');return;}pathSource=unit.group;pathUnit=id;navigate('path');}
function showUnitPicker(){openPart(pathSelection().part.id);}
function completeSet(id=activeSet){
 const l=lessons.find(l=>l.id===id);if(!isUnlocked(l))return;
 if(lessonProgress(l,progress).complete){showLesson(id);return;}
 if(session?.mode==='match')saveMatchSession();
 recentCompletedSet=l.id;progress.completedSets||={};progress.completedSets[l.id]=true;cloud?.enqueue({kind:'complete-set',setId:l.id,value:true});persist();
 session=null;activeSet=l.id;pathSource=partForLesson(l).id;pathUnit=l.category;view='set';history.replaceState(null,'',`#${lessonRoute(l)}`);render();
 const part=partForLesson(l),unit=part.units.find(u=>u.id===l.category),next=adjacentLesson(l),unitDone=groupProgress(unit,courseState()).complete,partDone=groupProgress(part,courseState()).complete;
 openModal(`<button class="icon-btn completion-close" data-action="close" aria-label="Kapat">${icon('close')}</button>${celebration()}<div class="completion-medal success-pop">${icon(partDone?'trophy':unitDone?'star':'check')}</div><span class="eyebrow">${partDone?'KISIM TAMAMLANDI':unitDone?'ÜNİTE TAMAMLANDI':'BİR ADIM DAHA'}</span><h2>${partDone?'Harika bir yol katettin!':unitDone?'Bu ünite tamam!':'Set tamamlandı!'}</h2><p>${escape(setTitle(l))}<br>${l.ids.length} kelimeyi öğrendim olarak işaretledin.</p>${unitDone?`<div class="earned-badge">${icon(byCategory.get(l.category).icon||'star')}<span><small>YENİ BÖLÜM ROZETİ</small><strong>${escape(byCategory.get(l.category).title)}</strong></span></div>`:''}${next?`<div class="next-unlocked">${icon('arrow')}<span>Sıradaki set<strong>${escape(setTitle(next))} · ${next.ids.length} kelime</strong></span></div><button class="primary wide" data-action="lesson" data-id="${next.id}">Devam et ${icon('arrow')}</button>`:`<div class="next-unlocked">${icon('trophy')}<span>${parts.length+' kısım, '+DATA.categories.length+' ünite'}, ${lessons.length} set.<strong>Tüm öğrenme yolunu tamamladın!</strong></span></div>`}<button class="secondary wide" data-action="nav" data-view="path">Öğrenme yolunu gör</button>`,'set-completion');
}
function showLesson(id){const lesson=lessons.find(l=>l.id===id);if(!lesson)return;if(!isUnlocked(lesson)){toast('Bu set kilitli. Önce sıradaki açık seti tamamla.');return;}if(activeSet!==id){setCardIndex=0;setCardFlipped=false;}activeSet=id;rememberSet(lesson);pathSource=partForLesson(lesson).id;pathUnit=lesson.category;navigate('set',id);}
function setLesson(){return lessons.find(l=>l.id===activeSet);}
function setPreview(){
 const l=setLesson(),w=byId.get(l.ids[setCardIndex]);
 if(!studyAvailable(w))return `<div class="offline-empty">${icon('download')}<h2>Bu bölüm henüz indirilmedi.</h2><p>İnternete bağlandığında bölümü indirip kartları yanında götürebilirsin.</p><button class="secondary" data-action="downloads">İndirilen bölümler</button></div>`;
 return `<div class="set-preview"><button class="set-flip ${setCardFlipped?'is-flipped':''}" data-action="set-flip" aria-label="${escape(setCardFlipped?w.tr:displayTerm(w))}. Kartı çevir" aria-pressed="${setCardFlipped}"><span class="set-card-inner"><span class="set-card-face card-face" aria-hidden="${setCardFlipped}"><span class="set-card-label">ALMANCA <span>${setCardIndex+1} / ${l.ids.length}</span></span><strong lang="de">${germanText(displayTerm(w))}</strong><span class="set-card-hint">${icon('cards')} Anlamını görmek için dokun</span></span><span class="set-card-face card-face set-card-back" aria-hidden="${!setCardFlipped}"><span class="set-card-label">TÜRKÇE <span>${setCardIndex+1} / ${l.ids.length}</span></span><strong lang="tr">${escape(w.tr)}</strong><span class="set-card-hint">${icon('cards')} Almancasını görmek için dokun</span></span></span></button><button class="set-expand" data-action="set-start" data-mode="flash" aria-label="Kartları tam ekranda çalış">${icon('expand')}</button></div><div class="set-card-nav"><button class="icon-btn" data-action="set-prev" aria-label="Önceki kart" ${setCardIndex===0?'disabled':''}>${icon('back')}</button><div class="set-dots" aria-hidden="true">${l.ids.length>12?`<span class="set-card-count">${setCardIndex+1} / ${l.ids.length}</span>`:l.ids.map((id,i)=>`<span class="${i===setCardIndex?'active':''}" aria-hidden="true"></span>`).join('')}</div><button class="icon-btn" data-action="set-next" aria-label="Sonraki kart" ${setCardIndex===l.ids.length-1?'disabled':''}>${icon('arrow')}</button></div><span class="sr-only" role="status" aria-live="polite">Kart ${setCardIndex+1} / ${l.ids.length}: ${escape(setCardFlipped?w.tr:displayTerm(w))}</span>${ratingButtons(w.id)}`;
}
function updateSetPreview(event){const focused=document.activeElement,action=focused?.dataset.action,index=focused?.dataset.index;const region=document.querySelector('#set-preview-region');if(!region)return;region.innerHTML=setPreview();animateIn('#set-preview-region .set-preview','question');if(event?.detail===0&&action)region.querySelector(`[data-action="${action}"]${index!==undefined?`[data-index="${index}"]`:''}`)?.focus({preventScroll:true});}
const studyModes=[
 ['flash','cards','Kartlar','Karteikarten','Çevir, kelimeyi ve anlamını keşfet.'],
 ['test','test','Test','Testen','Dört seçenekle kendini dene.'],
 ['match','match','Eşleştir','Zuordnen','Almanca ve Türkçe çiftleri bul.']
];
const isStudyMode=mode=>studyModes.some(([id])=>id===mode);
function setPage(){
 const l=setLesson();if(!isUnlocked(l))return pathPage();const prev=adjacentLesson(l,-1),next=adjacentLesson(l),lp=lessonProgress(l,progress),words=l.ids.map(id=>byId.get(id)),studiedWords=words.filter(w=>stat(w.id).correct+stat(w.id).wrong>0).length;
 return `<section class="study-set"><div class="set-toolbar"><button class="back-link" data-action="nav" data-view="path">${icon('back')} Öğrenme yolu</button><button class="set-share" data-action="set-share">${icon('share')} Paylaş</button></div><div class="set-layout"><div class="set-main"><div id="set-preview-region">${setPreview()}</div><div class="set-heading"><span class="eyebrow">${courseLabel().toUpperCase()} · ${partForLesson(l).number}. KISIM</span><h1>${escape(byCategory.get(l.category).title)}</h1><span class="set-of">Set ${l.setNumber} / ${l.setCount} · ${l.ids.length} kelime</span><p>${lp.complete?'Tamamlandı · Tekrar çalışabilirsin':''}</p></div></div><div class="set-tools"><div class="tools-label"><span class="eyebrow">NASIL ÇALIŞMAK İSTERSİN?</span><span>${studyModes.length} farklı yol</span></div><div class="set-mode-list" aria-label="Çalışma modları">${studyModes.map(([mode,ico,label,de,desc])=>`<button class="set-mode set-mode-${mode}" data-action="set-start" data-mode="${mode}"><span class="set-mode-icon">${icon(ico)}</span><span class="set-mode-copy"><strong>${label}<small lang="de">${de}</small></strong><span>${desc}</span></span>${icon('chevron')}</button>`).join('')}</div>${progress.matchSession?.scope===l.id?`<button class="set-resume" data-action="resume">${icon('pause')} Eşleştirmeye kaldığın yerden devam et ${icon('arrow')}</button>`:''}<section class="set-progress"><div class="row between"><h2>Bu sette ilerlemen</h2><strong>%${lp.percent}</strong></div><div class="progress-track" role="progressbar" aria-label="Set ilerlemesi" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${lp.percent}"><span style="width:${lp.percent}%"></span></div><p>${lp.manual?'Öğrendim olarak işaretlendi.':lp.practiced?'Tüm kelimelerle tekrar yapıldı.':`${lp.done} / ${lp.target} doğru eşleştirme`} <span>· ${studiedWords} kelime çalışıldı</span></p></section><div class="set-complete-action">${lp.complete?`<div class="set-complete-badge">${icon('check')} Bu set tamamlandı</div>${next?`<button class="primary wide" data-action="lesson" data-id="${next.id}">Sonraki sete geç ${icon('arrow')}</button>`:''}`:`<button class="primary wide complete-set-btn" data-action="complete-set" data-id="${l.id}">${icon('check')} Öğrendim — seti tamamla</button><p>Bildiğin kelimeleri işaretleyince sıradaki set açılır.</p>`}</div></div></div><section class="set-word-section"><div class="section-title"><h2>Setteki kelimeler <span>${l.ids.length}</span></h2><span class="muted small">Almanca · Türkçe</span></div><div class="word-list">${wordRows(words.filter(studyAvailable))}</div></section><div class="set-pagination">${prev?`<button class="secondary" data-action="lesson" data-id="${prev.id}">${icon('back')} Önceki set</button>`:'<span></span>'}${next?`<button class="secondary" data-action="${isUnlocked(next)?'lesson':'locked'}" data-id="${next.id}" data-message="Önce bu seti tamamla." aria-disabled="${!isUnlocked(next)}">Sonraki set ${icon(isUnlocked(next)?'arrow':'lock')}</button>`:''}</div></section>`;
}
function startSet(mode){
 const l=setLesson();if(l&&!studyAvailable(byId.get(l.ids[0]))){showDownloads();return;}if(!isUnlocked(l)||!isStudyMode(mode))return;
 if(mode==='test'){setup('test',l.id);return;}
 config={mode,scope:l.id,target:0,direction:testDirection,limit:'all'};startSession();
 if(mode==='flash'&&session)session.index=setCardIndex;
 renderSession();
}
function shareSet(){const l=setLesson();if(!l)return;openModal(`<div class="modal-top"><h2>Set ${l.setNumber} · Paylaş</h2><button class="icon-btn" data-action="close" aria-label="Kapat">${icon('close')}</button></div><p class="intro">${l.ids.length} kelimeyi Almanca ve Türkçe karşılıklarıyla paylaş.</p><div class="share-actions"><button class="primary wide" data-action="share-words">${icon('share')} Kelimeleri paylaş</button><button class="secondary wide" data-action="copy-words">${icon('cards')} Kelime listesini kopyala</button><button class="secondary wide" data-action="copy-set-link">${icon('book')} Set bağlantısını kopyala</button></div><p class="form-help">Set bağlantısı, bu siteye erişimi olan kişiler tarafından açılabilir.</p>`);}
async function copySetContent(text){try{await navigator.clipboard.writeText(text);toast('Kopyalandı.');}catch{openModal(`<div class="modal-top"><h2>Kopyalamak için seç</h2><button class="icon-btn" data-action="close" aria-label="Kapat">${icon('close')}</button></div><label class="sr-only" for="share-copy">Paylaşılacak içerik</label><textarea id="share-copy" class="share-copy" readonly>${escape(text)}</textarea>`);document.querySelector('#share-copy').select();}}
async function shareWords(){const l=setLesson();if(!l)return;const text=lessonShareText(l,poolFor(l.id),courseLabel());if(navigator.share){try{await navigator.share({title:`Schatz · ${setTitle(l)}`,text});return;}catch(error){if(error.name==='AbortError')return;}}await copySetContent(text);}

function topics(){return `<section class="word-topic-browser"><header class="workspace-heading"><div><span class="eyebrow">${courseLabel().toUpperCase()} · KELİMELER</span><h1>Konunu seç, çalışmaya başla.</h1><p>${DATA.categories.length} konu. İstediğin konunun tüm kelimelerini birlikte çalış.</p></div></header><div class="word-topic-list">${DATA.categories.map(c=>`<button class="word-topic-choice" data-action="category" data-id="${c.id}"><img src="./illustrations/topics/${c.id.replace('.','-')}.webp" width="96" height="72" alt="" loading="lazy"><span><strong>${escape(c.title)}</strong><span lang="de">${escape(c.de)}</span><small>${c.count} kelime</small></span>${icon('arrow')}</button>`).join('')}</div></section>`;}

function collectionPool(){const allowed=allowedWordIds();return DATA.words.filter(w=>allowed.has(w.id)&&studyAvailable(w)&&(view!=='saved'||favorite(w.id))&&(!category||category==='all'||w.category===category));}
function currentWords(){let list=collectionPool();if(wordFilter==='new')list=list.filter(w=>!stat(w.id).correct&&!stat(w.id).wrong&&!progress.ratings?.[w.id]);if(wordFilter==='difficult')list=list.filter(w=>stat(w.id).wrong>0);if(wordFilter==='mastered')list=list.filter(w=>stat(w.id).match>=15);if(['known','unsure','repeat'].includes(wordFilter))list=list.filter(w=>progress.ratings?.[w.id]===wordFilter);if(query){const q=normalize(query);list=list.filter(w=>normalize(w.de+' '+w.tr+' '+w.topic).includes(q));}if(sort==='alpha')list=[...list].sort((a,b)=>a.de.localeCompare(b.de,'de'));return list;}
function collectionChips(){const pool=collectionPool(),r=ratingSummary(pool.map(w=>w.id),progress.ratings);return [['all','Tümü',pool.length],['known','Biliyorum',r.known],['unsure','Kararsızım',r.unsure],['repeat','Tekrar',r.repeat],['difficult','Hata yaptıklarım',pool.filter(w=>stat(w.id).wrong>0).length],['new','Yeni',pool.filter(w=>!stat(w.id).correct&&!stat(w.id).wrong&&!progress.ratings?.[w.id]).length]].map(([id,label,count])=>`<button class="filter-chip filter-${id} ${wordFilter===id?'selected':''}" data-action="word-chip" data-id="${id}" aria-pressed="${wordFilter===id}">${label}<span>${fmt(count)}</span></button>`).join('');}
function wordRows(words){return words.map(w=>`<article class="word-row"><button class="word-open" data-action="word" data-id="${w.id}" aria-label="${escape(displayTerm(w))}: ayrıntıları aç"><div><strong lang="de">${germanText(displayTerm(w))}</strong><small class="source-topic">${escape(byCategory.get(w.category).title)} · ${stat(w.id).match||0} eşleşme</small></div><p>${escape(w.tr)}</p>${progress.ratings?.[w.id]?`<span class="word-rating rate-${progress.ratings[w.id]}">${ratingLabels[progress.ratings[w.id]]}</span>`:''}</button><button class="icon-btn ${favorite(w.id)?'saved':''}" data-action="favorite" data-id="${w.id}" aria-label="${favorite(w.id)?'Kaydedilenlerden kaldır':'Kelimeyi kaydet'}" aria-pressed="${favorite(w.id)}">${icon('bookmark')}</button></article>`).join('');}
function emptyState(saved=false){return `<div class="empty workspace-empty"><span class="empty-art">${icon(saved?'bookmark':'search')}</span><span class="eyebrow">${saved?'SANA ÖZEL BİR KOLEKSİYON':'KELİMELER BURADA'}</span><h3>${saved?'İlk kelimeni kaydet.':'Biraz farklı arayalım.'}</h3><p>${saved?'Bir kelimenin yanındaki yer imine dokun. Tekrar görmek istediklerin burada toplansın.':'Bu arama ve filtrelerle eşleşen kelime yok. Farklı bir kelime yazabilir veya filtreleri temizleyebilirsin.'}</p><button class="secondary" data-action="${saved?'nav':'clear-filters'}" data-view="words">${saved?'Kelimeleri keşfet':'Filtreleri temizle'} ${icon('arrow')}</button></div>`;}
function listResults(){const list=currentWords();return `<div class="list-count">${fmt(list.length)} kelime ve ifade ${query?'bulundu':''} <span class="muted">· ${sort==='source'?'Kaynak sırası':'Alfabetik sıra'}</span></div>${list.length?`<div class="word-list">${wordRows(list.slice(0,visible))}</div>${list.length>visible?`<button class="secondary more" data-action="more">40 kelime daha göster ${icon('arrow')}</button>`:''}`:emptyState(view==='saved'&&!poolFor('saved').length)}`;}
function collection(){const isSaved=view==='saved',c=view==='category'?byCategory.get(category):null,saved=poolFor('saved').length,availableCategories=new Set(poolFor('all').map(w=>w.category));return `<section class="collection-page">${c?`<button class="back-link" data-action="nav" data-view="words">${icon('back')} Tüm konular</button><header class="workspace-heading"><div><span class="eyebrow">${courseLabel()} · KELİMELER</span><h1>${escape(c.title)}</h1><p>${escape(c.de)} · ${c.count} kelime ve ifade</p></div>${categorySymbol(c,DATA.categories.indexOf(c))}</header>`:`<header class="workspace-heading"><div><span class="eyebrow">KELİME ATÖLYEN</span><h1>${isSaved?'Bir daha bakalım.':'Kelimelerin, bir arada.'}</h1><p>${isSaved?'Kaydettiklerini hatırla, öğrendiklerini yanında taşı.':'Bul, keşfet ve tekrar etmek istediklerini seç.'}</p></div><span class="heading-symbol">${icon(isSaved?'bookmark':'book')}</span></header>`}${isSaved&&saved?`<div class="saved-study-banner"><span class="saved-stack">${icon('cards')}</span><div><strong>${fmt(saved)} kelime seni bekliyor</strong><p>Kaydettiklerinle kısa bir kart turu yap.</p></div><button class="primary" data-action="setup" data-mode="flash" data-category="saved">Kartları aç ${icon('arrow')}</button></div><div class="saved-mode-actions">${[['test','test','Test çöz'],['match','match','Eşleştir']].map(([mode,ico,label])=>`<button class="secondary" data-action="setup" data-mode="${mode}" data-category="saved">${icon(ico)} ${label}</button>`).join('')}</div>`:c?`<div class="category-actions"><button class="primary" data-action="setup" data-mode="flash" data-category="${c.id}">${icon('cards')} Kartlarla çalış</button><button class="secondary" data-action="setup" data-mode="test" data-category="${c.id}">${icon('test')} Test çöz</button><button class="secondary" data-action="setup" data-mode="match" data-category="${c.id}">${icon('match')} Eşleştir</button></div>`:''}<div class="collection-toolbar"><label class="search-field">${icon('search')}<span class="sr-only">Almanca veya Türkçe kelime ara</span><input id="word-search" type="search" placeholder="Almanca veya Türkçe ara…" value="${escape(query)}" autocomplete="off"></label><div class="collection-selects">${!c?`<label><span>Konu</span><select id="category-filter" aria-label="Konu filtresi"><option value="all">Tüm konular</option>${DATA.categories.filter(c=>availableCategories.has(c.id)).map(c=>`<option value="${c.id}" ${category===c.id?'selected':''}>${escape(c.title)}</option>`).join('')}</select></label>`:''}<label><span>Sıralama</span><select id="word-sort" aria-label="Sıralama"><option value="source" ${sort==='source'?'selected':''}>Kaynak sırası</option><option value="alpha" ${sort==='alpha'?'selected':''}>Almanca A–Z</option></select></label></div></div><div id="collection-chips" class="collection-chips" role="group" aria-label="Kelime durumuna göre filtrele">${collectionChips()}</div><div class="collection-caption"><span>${icon('info')} Seçtiğin konunun kelimeleri gösterilir.</span>${!c?`<button class="link-btn" data-action="nav" data-view="topics">Konular ${icon('arrow')}</button>`:''}</div><div id="list-results">${listResults()}</div><div class="article-legend" aria-label="Artikel renkleri"><span><b class="article-der">der</b> mavi</span><span><b class="article-die">die</b> kırmızı</span><span><b class="article-das">das</b> yeşil</span></div></section>`;}
function refreshList(){const container=document.querySelector('#list-results');if(container)container.innerHTML=listResults();const chips=document.querySelector('#collection-chips');if(chips)chips.innerHTML=collectionChips();}
function progressPage(){
 const state=courseState(),stats=DATA.words.map(w=>stat(w.id)),correct=stats.reduce((s,w)=>s+(w.correct||0),0),wrong=stats.reduce((s,w)=>s+(w.wrong||0),0),accuracy=correct+wrong?Math.round(correct/(correct+wrong)*100):null,pct=Math.round(state.completed/lessons.length*100),ratings=ratingSummary(DATA.words.map(w=>w.id),progress.ratings);
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {label:d.toLocaleDateString('tr-TR',{weekday:'short'}),count:progress.days[dayKey(d)]||0};}),max=Math.max(1,...days.map(d=>d.count));
 return `<section class="insights-page"><header class="workspace-heading"><div><span class="eyebrow">HER KÜÇÜK ADIM SAYILIR</span><h1>Öğrendiklerine bir bak.</h1><p>Tekrarların, tamamladığın setler ve sana kalan yol.</p></div><span class="heading-symbol">${icon('chart')}</span></header><section class="journey-overview"><div class="completion-ring" style="--percent:${pct}%" role="img" aria-label="Setlerin yüzde ${pct} kadarı tamamlandı"><span><strong>%${pct}</strong><small>tamamlandı</small></span></div><div class="journey-overview-copy"><span class="eyebrow">${courseLabel()} YOLCULUĞUN</span><h2>${state.completed}<span> / ${lessons.length} set</span></h2><p>${state.completed===lessons.length?'Bütün setleri tamamladın. Dilediğin zaman tekrar edebilirsin.':`${lessons.length-state.completed} set keşfedilmeyi bekliyor.`}</p><button class="link-btn" data-action="nav" data-view="learn">Öğrenme yoluna dön ${icon('arrow')}</button></div></section><div class="insight-metrics"><article><span class="metric-symbol">${icon('brain')}</span><strong>${fmt(ratings.known)}</strong><span>Biliyorum dediğin</span><small>${courseLabel()} kelimeleri</small></article><article><span class="metric-symbol">${icon('target')}</span><strong>${accuracy===null?'—':'%'+accuracy}</strong><span>Cevap doğruluğun</span><small>${fmt(correct+wrong)} cevap üzerinden</small></article><article><span class="metric-symbol">${icon('flame')}</span><strong>${getStreak(progress.days)}</strong><span>Günlük serin</span><small>${courseLabel()} çalışma geçmişi</small></article></div><div class="insights-grid"><section class="insight-panel"><div class="section-title"><div><span class="eyebrow">${courseLabel().toUpperCase()}</span><h2>Son 7 gün</h2></div><span class="pill">${fmt(days.reduce((n,d)=>n+d.count,0))} cevap</span></div><div class="week-chart" role="img" aria-label="${days.map(d=>d.label+': '+d.count+' cevap').join(', ')}">${days.map((d,i)=>`<div class="week-day ${i===6?'today':''}"><span>${d.count}</span><div class="week-bar" style="height:${Math.max(4,d.count/max*100)}px"></div><span>${d.label}</span></div>`).join('')}</div></section></div><section class="progress-topics"><div class="section-title"><div><span class="eyebrow">BÖLÜM BÖLÜM</span><h2>İlerleme haritan</h2></div><span class="section-count">${DATA.categories.length} konu</span></div>${parts.map(p=>{const g=groupProgress(p,state);return `<details class="progress-group" ${parts.length===1?'open':''}><summary><span class="progress-group-icon">${icon(g.complete?'check':p.units[0]?.icon||'book')}</span><span><strong>${escape(p.title)}</strong><small>${g.done} / ${g.total} set · ${p.units.length} konu</small></span><span class="group-percentage">%${g.percent}</span>${icon('chevron')}</summary><div class="progress-group-content">${p.units.map(u=>{const q=groupProgress(u,state);return `<button class="progress-unit" data-action="${q.unlocked?'open-unit':'locked'}" data-id="${u.id}" data-message="Önce bir önceki üniteyi tamamla." aria-disabled="${!q.unlocked}"><span>${escape(u.title)}<small>${q.done} / ${q.total} set</small></span><span class="progress-track"><span style="width:${q.percent}%"></span></span>${icon(q.complete?'check':q.unlocked?'arrow':'lock')}</button>`;}).join('')}</div></details>`;}).join('')}</section>${badgeGallery()}<footer class="insights-footer">${syncBadge()}<span>${courseLabel()} koleksiyonu</span></footer></section>`;
}
function pageContent(){
 if(view==='learn')return home();
 if(!lessons.length)return coursePicker()+emptyCourse();
 if(view==='part')return partPage();
 if(view==='path')return pathPage();
 if(view==='set')return setPage();
 if(view==='progress')return coursePicker()+progressPage();
 if(view==='words'||view==='topics')return coursePicker()+topics();
 return collection();
}
function render(){
 if(session){renderSession();return;}
 paintScreen(shell(pageContent()),screenKey(),view==='set'&&screenDirection!=='back'?'set':screenDirection);
 screenDirection='forward';
}
function navigate(to,id=null,course=activeCourse){
 if(to==='saved')to='words';
 if(to==='part'){const part=parts.find(p=>p.id===(id||pathSource));if(!part||!groupProgress(part,courseState()).unlocked){toast('Önce bir önceki kısmı tamamla.');return;}}
 if(to==='set'&&!isUnlocked(lessons.find(l=>l.id===(id||activeSet)))){toast('Önce sıradaki açık seti tamamla.');return;}
 if(to==='category'&&!poolFor(id).length){toast('Bu ünite henüz açılmadı.');return;}
 rememberScroll();screenDirection=to==='path'&&view==='set'||to==='part'&&['path','set'].includes(view)||to==='learn'&&['part','path'].includes(view)?'back':'forward';
 if(session){saveMatchSession();session=null;}
 if(course!==activeCourse)selectCourse(course);
 closeModal(false);view=to;category=to==='category'?id:null;query='';visible=40;wordFilter='all';sort='source';
 if(to==='set')activeSet=id||activeSet;
 if(to==='part')pathSource=id||pathSource;
 const selection=to==='path'?pathSelection():null,hash=to==='part'?`part/${pathSource}`:to==='set'?lessonRoute(setLesson()):to==='path'?`path/${selection.part.id}/${selection.unit.id}`:to==='category'?`category/${id}`:`${to}/${activeCourse}`;
 if(location.hash!==`#${hash}`)history.pushState(null,'',`#${hash}`);render();window.scrollTo({top:['part','path'].includes(to)?(viewScroll.get(screenKey())||0):0,behavior:'instant'});
}
function fromHash(){
 rememberScroll();screenDirection='back';
 const [requestedView,...route]=location.hash.slice(1).split('/'),v=requestedView==='saved'?'words':requestedView,c=route[0];let blocked=false;
 const routeCourse=courseViews.includes(v)?courses.find(course=>course.id===c)
  :v==='category'?courses.find(course=>course.data.categories.some(cat=>cat.id===c))
  :['part','path','set'].includes(v)?courses.find(course=>course.parts.some(part=>part.id===c)):null;
 // Numeric set links and unqualified study paths predate the level selector.
 if(routeCourse)selectCourse(routeCourse.id);
 else if(['part','path','set','category'].includes(v))selectCourse('testdaf');
 if(courseViews.includes(v)||!v){
  view=v||'learn';category=null;
  const hash=`#${view}/${activeCourse}`;
  if(location.hash!==hash)history.replaceState(null,'',hash);
 }
 else if(v==='part'){const part=parts.find(p=>p.id===c);if(part&&groupProgress(part,courseState()).unlocked){pathSource=part.id;view='part';category=null;}else{view='learn';category=null;history.replaceState(null,'',`#learn/${activeCourse}`);toast('Bu bölüm henüz açılmadı.');}}
 else if(v==='path'){pathSource=c||null;pathUnit=route[1]||null;view='path';category=null;const selection=pathSelection();history.replaceState(null,'',`#path/${selection.part.id}/${selection.unit.id}`);}
 else if(v==='set'){
  const l=resolveLessonRoute(route,lessons,DATA.words);
  if(isUnlocked(l)){view='set';category=null;if(activeSet!==l.id){setCardIndex=0;setCardFlipped=false;}activeSet=l.id;rememberSet(l);pathSource=partForLesson(l).id;pathUnit=l.category;history.replaceState(null,'',`#${lessonRoute(l)}`);}
  else{view='path';pathSource=l?partForLesson(l).id:null;pathUnit=l?l.category:null;blocked=true;}
 }else if(v==='category'&&byCategory.has(c)&&poolFor(c).length){view=v;category=c;}
 else{view='learn';category=null;}
 session=null;query='';visible=40;render();window.scrollTo({top:viewScroll.get(screenKey())||0,behavior:'instant'});if(blocked){const {part,unit}=pathSelection();history.replaceState(null,'',`#path/${part.id}/${unit.id}`);toast('Bu set henüz açılmadı. Sıradaki açık setten devam edebilirsin.');}
}
function openModal(html,extra=''){lastFocus=document.activeElement;modalRoot.innerHTML=`<div class="modal-backdrop"><section class="modal ${extra}" role="dialog" aria-modal="true" aria-label="${extra==='word-detail'?'Kelime ayrıntısı':extra==='downloads-modal'?'Çevrimdışı bölümler':extra==='settings-modal'?'Ayarlar':'Çalışma ayarları'}" tabindex="-1">${html}</section></div>`;document.body.classList.add('modal-open');modalRoot.querySelector('.modal').focus();}
function closeModal(focus=true){modalRoot.innerHTML='';document.body.classList.remove('modal-open');if(focus&&lastFocus?.isConnected)lastFocus.focus();}
function toggleFavorite(id){if(favorite(id))progress.favorites=progress.favorites.filter(x=>x!==id);else progress.favorites.push(id);const selected=favorite(id);cloud?.enqueue({kind:'favorite',wordId:id,value:selected});persist();const is=favorite(id);document.querySelectorAll(`[data-action="favorite"][data-id="${id}"]`).forEach(el=>{el.classList.toggle('saved',is);el.setAttribute('aria-pressed',is);el.setAttribute('aria-label',is?'Kaydedilenlerden kaldır':'Kelimeyi kaydet');if(el.classList.contains('detail-save'))el.innerHTML=icon('bookmark')+(is?'Kaydedildi':'Kelimeyi kaydet');});if(view==='saved'&&!session)refreshList();toast(is?'Kelime kaydedildi.':'Kelime kaydedilenlerden kaldırıldı.');}
function showWord(id){if(session){session.autoPaused=true;if(['test','learn'].includes(session.mode)&&session.answered)renderTest();}const w=byId.get(id);if(!w||!studyAvailable(w)||!allowedWordIds().has(id))return;const c=byCategory.get(w.category),source=DATA.sources.find(s=>s.id===w.source);openModal(`<div class="modal-top"><div class="word-label">${escape(c.title)} · #${w.sourceNo}</div><button class="icon-btn" data-action="close" aria-label="Kapat">${icon('close')}</button></div><h2 lang="de">${germanText(displayTerm(w))}</h2><p class="meaning">${escape(w.tr)}</p><div class="tag-wrap">${w.grammar?`<span class="pill">${escape(w.grammar)}</span>`:''}${w.register?`<span class="pill">${escape(w.register)}</span>`:''}<span class="pill">${stat(w.id).match||0} eşleşme</span></div>${w.exampleDe||w.exampleTr?`<div class="example-box">${w.exampleDe?`<div class="lang-label">ALMANCA ÖRNEK</div><p lang="de">${germanText(w.exampleDe)}</p>`:''}${w.exampleTr?`<div class="lang-label">TÜRKÇE ÇEVİRİ</div><p>${escape(w.exampleTr)}</p>`:''}</div>`:''}${w.hint?`<div class="hint">${icon('spark')} ${escape(w.hint)}</div>`:''}<a class="source-ref" href="${source.url}#page=${w.pdfPage}" target="_blank" rel="noopener">Kaynak: ${escape(source.name)} · PDF s. ${w.pdfPage}, madde ${w.sourceNo}${w.bookPage?' · Kitap s. '+w.bookPage:''} ↗<br>${escape(w.topic)}</a><div class="detail-controls"><button class="secondary detail-save ${favorite(w.id)?'saved':''}" data-action="favorite" data-id="${w.id}" aria-pressed="${favorite(w.id)}">${icon('bookmark')}${favorite(w.id)?'Kaydedildi':'Kelimeyi kaydet'}</button></div>`,'word-detail');}
function poolFor(scope){if(scope==='review')return reviewWords().slice(0,10);if(scope?.startsWith('lesson:')){const l=lessons.find(l=>l.id===scope);return isUnlocked(l)?l.ids.map(id=>byId.get(id)).filter(studyAvailable):[];}const allowed=allowedWordIds(),words=DATA.words.filter(w=>allowed.has(w.id)&&studyAvailable(w));if(scope==='saved')return words.filter(w=>favorite(w.id));if(scope==='difficult')return words.filter(w=>stat(w.id).wrong>0);if(scope==='all')return words;return words.filter(w=>w.category===scope);}
function setup(mode,scope){if(!isStudyMode(mode)||!lessons.length)return;config={mode,scope:scope||DATA.categories[0].id,target:0,direction:testDirection,limit:scope?.startsWith('lesson:')?'all':'10'};renderSetup();}
function renderSetup(){const {mode,scope,direction,limit}=config;
 const set=lessons.find(l=>l.id===scope);
 if(mode==='test'&&set){openModal(`<div class="modal-top"><div><span class="eyebrow">SET ${set.setNumber} · ${set.ids.length} KELİME</span><h2>Kendini dene.</h2></div><button class="icon-btn" data-action="close" aria-label="Kapat">${icon('close')}</button></div><p class="intro">${escape(byCategory.get(set.category).title)}</p><div class="form-field"><span class="form-label">Soru yönü</span><div class="segmented"><button data-action="config" data-key="direction" data-value="de-tr" class="${direction==='de-tr'?'chosen':''}" aria-pressed="${direction==='de-tr'}">Almanca → Türkçe</button><button data-action="config" data-key="direction" data-value="tr-de" class="${direction==='tr-de'?'chosen':''}" aria-pressed="${direction==='tr-de'}">Türkçe → Almanca</button></div></div><p class="form-help">Test sırasında da yönü değiştirebilirsin. Sen bitirene kadar devam eder.</p><button class="primary wide" data-action="start">Teste başla ${icon('arrow')}</button>`,'test-setup');return;}
const lesson=lessons.find(l=>l.id===scope),pool=poolFor(scope),availableCategories=new Set(poolFor('all').map(w=>w.category)),count=limit==='all'?pool.length:Math.min(Number(limit),pool.length),name={match:'Eşleştirme',test:'Kendini dene',flash:'Kelime kartları'}[mode];openModal(`<div class="modal-top"><h2>${mode==='test'?'Test':name}</h2><button class="icon-btn" data-action="close" aria-label="Kapat">${icon('close')}</button></div><p class="intro">${mode==='match'?'İki taraftan da başlayabilirsin. Her doğru eşleşmeden sonra yeni bir çift eklenir ve kartlar karışır.':mode==='test'?'Soru yönünü seç, dört seçenekten doğru karşılığı bul. Test sen bitirene kadar devam eder.':'Kartı çevir, anlamını keşfet. Kelimeler kaynak sırasıyla gelir.'}</p><div class="form-field"><label for="study-scope">Neyi çalışalım?</label><select class="form-select" id="study-scope">${lesson?`<option value="${scope}" selected>${courseLabel()} · Bölüm ${lesson.number} · ${lesson.ids.length} madde</option>`:''}<option value="all" ${scope==='all'?'selected':''}>Açık setlerdeki kelimeler · ${poolFor('all').length}</option><option value="saved" ${scope==='saved'?'selected':''}>Kaydettiklerim · ${poolFor('saved').length}</option><option value="difficult" ${scope==='difficult'?'selected':''}>Hata yaptıklarım</option>${DATA.categories.filter(c=>availableCategories.has(c.id)).map(c=>`<option value="${c.id}" ${scope===c.id?'selected':''}>${c.title} · ${c.count}</option>`).join('')}</select></div>${mode==='test'?`<div class="form-field"><span class="form-label">Soru yönü</span><div class="segmented"><button data-action="config" data-key="direction" data-value="de-tr" class="${direction==='de-tr'?'chosen':''}" aria-pressed="${direction==='de-tr'}">Almanca → Türkçe</button><button data-action="config" data-key="direction" data-value="tr-de" class="${direction==='tr-de'?'chosen':''}" aria-pressed="${direction==='tr-de'}">Türkçe → Almanca</button></div></div>`:''}<div class="form-field"><span class="form-label">Çalışma seti${lesson?' · Bölümdeki tüm maddeler':''}</span><div class="segmented">${(lesson?['all']:['10','20','all']).map(n=>`<button data-action="config" data-key="limit" data-value="${n}" class="${limit===n?'chosen':''}" aria-pressed="${limit===n}">${n==='all'?'Tümü':n+' kelime'}</button>`).join('')}</div><p class="form-help">${mode==='match'?'Seçtiğin kelimeler sınırsız döngüde tekrar eder.':'Seçtiğin konunun kaynak sırasındaki ilk maddeleri. Tüm maddeler için “Tümü”nü seç.'}</p></div><div class="form-summary">${count?`${count} kelime ve ifade ${mode==='match'?'· Sınırsız eşleştirme':mode==='test'?'· Sınırsız soru · 4 seçenek':'· Kelime kartları'}`:'Bu seçime uygun kelime yok. Başka bir konu seçebilirsin.'}</div><button class="primary wide" data-action="start" ${!count?'disabled':''}>${mode==='flash'?'Kartları aç':'Başlayalım'} ${icon('arrow')}</button>${progress.matchSession&&mode==='match'?'<button class="link-btn" style="margin:18px auto 0;display:flex" data-action="resume">Yarım kalan eşleştirmeme devam et</button>':''}`);}
function startSession(){const pool=poolFor(config.scope),target=0;let ids=makeDeck(pool,counts(),config.limit,target);if(config.focus)ids=focusIds(ids,progress.ratings);if(!ids.length)return;closeModal(false);const title=config.scope.startsWith('lesson:')?setTitle(lessons.find(l=>l.id===config.scope)):config.scope==='all'?'Tüm konular':config.scope==='saved'?'Kaydettiklerim':config.scope==='difficult'?'Hata yaptıklarım':config.scope==='review'?'Tekrar zamanı':byCategory.get(config.scope).title;
 if(config.mode==='match'){session={mode:'match',ids,target,title,scope:config.scope,correct:0,wrong:0,selected:null,locked:false,left:[],right:[],feedback:''};fillBoard();saveMatchSession();}
 else if(['test','learn'].includes(config.mode)){session={mode:config.mode,ids,title,scope:config.scope,direction:config.direction,correct:0,wrong:0,queue:[],answered:false,question:null,learning:config.mode==='learn'?createLearningRound(ids):null};nextQuestion();}
 else session={mode:'flash',ids,baseIds:pool.map(w=>w.id),title,scope:config.scope,index:0,flipped:false,reviewDone:false};
 rememberScroll();window.scrollTo(0,0);renderSession();}
function nextBoardId(active,previous=null){
 const labels=active.map(id=>byId.get(id));
 const eligible=session.ids.filter(id=>{const word=byId.get(id);return !labels.some(other=>normalize(other.de)===normalize(word.de)||normalize(other.tr)===normalize(word.tr));});
 return nextMatchId(eligible,active,counts(),session.target,previous);
}
function fillBoard(){const active=[];for(let i=0;i<5;i++){const id=nextBoardId(active);if(id)active.push(id);}session.left=[...active];session.right=shuffle(active);}
function saveMatchSession(){if(session?.mode!=='match')return;progress.matchSession={ids:session.ids,target:session.target,title:session.title,scope:session.scope,correct:session.correct,wrong:session.wrong};cloud?.meta('matchSession',progress.matchSession);persist();}
function resumeMatch(){
 const saved=progress.matchSession;if(!saved)return;
 const course=courses.find(c=>c.data.words.some(w=>w.id===saved.ids.find(id=>byId.has(id))));if(course)selectCourse(course.id);
 let l=lessons.find(l=>l.id===saved.scope);
 if(!l&&saved.scope?.startsWith('lesson:'))l=lessons.find(l=>l.ids.includes(saved.ids.find(id=>byId.has(id))));
 const scope=l?.id||saved.scope||'all',allowed=new Set(poolFor(scope).map(w=>w.id)),ids=saved.ids.filter(id=>allowed.has(id));
 if(!ids.length){toast('Bu çalışma henüz açılmamış bir sette. Öğrenme yolundan devam edebilirsin.');return;}
 closeModal(false);session={...saved,ids,scope,target:0,title:l?setTitle(l):saved.title,mode:'match',selected:null,locked:false,left:[],right:[],feedback:''};
 if(l){activeSet=l.id;pathSource=partForLesson(l).id;pathUnit=l.category;view='set';history.replaceState(null,'',`#${lessonRoute(l)}`);}
 fillBoard();saveMatchSession();if(!session.left.length){progress.matchSession=null;cloud?.meta('matchSession',null);persist();finishSession(true);return;}renderSession();window.scrollTo(0,0);
}
function sessionHeader(label,percentage=0){return `<header class="session-header"><button class="icon-btn" data-action="exit-session" aria-label="Çalışmadan çık">${icon('close')}</button><div class="session-progress"><div class="row between"><span>${escape(session.title)}</span><span id="session-label">${label}</span></div><div class="progress-track"><span id="session-bar" style="width:${percentage}%"></span></div></div></header>`;}
function renderSession(){if(!session)return;if(session.mode==='result'){paintScreen(resultPage(),'result:'+session.previousMode);return;}if(session.mode==='match'){
 const done=session.ids.reduce((n,id)=>n+Math.min(session.target||Infinity,stat(id).match),0),total=session.target*session.ids.length;
 paintScreen(`<main class="session">${sessionHeader(session.target?`${fmt(done)} / ${fmt(total)} tekrar`:'∞ Sınırsız',session.target?done/total*100:0)}<div class="session-title"><span class="session-mode-name">ZUORDNEN · EŞLEŞTİR</span><h1>Doğru çifti bul.</h1><p>Bir Almanca kelimeye ve Türkçe karşılığına dokun.<br>İstersen önce Türkçe kartı seç.</p><span class="session-badge">${session.ids.length} KELİME · ${session.target?'HER BİRİ 15 TEKRAR':'SINIRSIZ TEKRAR'}</span></div><div id="match-board">${matchBoard()}</div><div class="match-feedback" role="status" aria-live="polite">${escape(session.feedback||'')}</div><div class="match-foot"><span>${icon('check')} <b id="match-correct">${session.correct}</b> doğru</span><span>·</span><span><b id="match-wrong">${session.wrong}</b> hata</span><span>·</span><span class="sync-text">${syncText()}</span></div><button class="session-exit" data-action="exit-session">Ara ver ve çık</button></main>`,`match:${session.scope}`);
 }else if(['test','learn'].includes(session.mode))renderTest();else renderFlash();}
function matchBoard(){return `<div class="match-grid">${['left','right'].map(side=>`<div class="match-column"><div class="column-label">${side==='left'?'<span class="de-flag"></span> ALMANCA':'TÜRKÇE'}</div>${session[side].map((id,idx)=>{const w=byId.get(id);const label=w?(side==='left'?displayTerm(w):w.tr):'';return `<button class="match-tile ${!id?'vacant ':''}${label.length>110?'xlong':label.length>50?'long':''}" data-action="match-tile" data-id="${id||''}" data-side="${side}" data-slot="${idx}" ${!id?'disabled':''} lang="${side==='left'?'de':'tr'}" aria-pressed="false">${side==='left'?germanText(label):escape(label)}</button>`;}).join('')}</div>`).join('')}</div>`;}
function selectMatch(el,event){if(event?.detail>0)el.blur();if(!session||session.mode!=='match'||session.locked||!el.dataset.id)return;const side=el.dataset.side,id=el.dataset.id,selected=session.selected;
 if(!selected||selected.side===side){document.querySelectorAll('.match-tile.selected').forEach(e=>{e.classList.remove('selected');e.setAttribute('aria-pressed','false');});if(selected?.id===id&&selected.side===side){session.selected=null;return;}session.selected={id,side};el.classList.add('selected');el.setAttribute('aria-pressed','true');return;}
 session.locked=true;const other=document.querySelector(`.match-tile[data-id="${selected.id}"][data-side="${selected.side}"]`);const good=id===selected.id;for(const tile of [el,other]){tile.classList.remove('selected');tile.setAttribute('aria-pressed','false');tile.classList.add(good?'correct':'wrong');}session.selected=null;sound(good);
 const current=session,keyboard=event?.detail===0,focusSlot=el.dataset.slot;
 if(good){session.correct++;recordAnswer(progress,id,true,'match');cloud?.enqueue({kind:'answer',wordId:id,correct:true,mode:'match',day:dayKey()});session.feedback='Doğru eşleşme!';}
 else {session.wrong++;recordAnswer(progress,selected.id,false,'match');cloud?.enqueue({kind:'answer',wordId:selected.id,correct:false,mode:'match',day:dayKey()});session.feedback='Bu ikisi eşleşmiyor. Tekrar deneyebilirsin.';}
 saveMatchSession();
 setTimeout(()=>{if(session!==current)return;if(good){const li=session.left.indexOf(id),ri=session.right.indexOf(id);const active=session.left.filter(x=>x&&x!==id);const next=nextBoardId(active,id);session.left[li]=next;session.right[ri]=next;Object.assign(session,shuffleMatchColumns(session.left,session.right));if(!session.left.some(Boolean)){progress.matchSession=null;cloud?.meta('matchSession',null);persist();finishSession(true);return;}}
 session.selected=null;session.locked=false;
 if(good){
  const board=document.querySelector('#match-board');board.innerHTML=matchBoard();
  animateIn('#match-board .match-grid','question');
  if(keyboard)board.querySelector(`[data-side="${side}"][data-slot="${focusSlot}"]:not(:disabled)`)?.focus({preventScroll:true});
 }
 else for(const tile of [el,other])tile.classList.remove('wrong','selected');
 document.querySelector('#match-correct').textContent=session.correct;document.querySelector('#match-wrong').textContent=session.wrong;document.querySelector('.match-feedback').textContent=session.feedback;
 },good?450:650);
}
function nextQuestion(){
 let id;
 if(session.mode==='learn'){id=takeLearningWord(session.learning);if(!id){finishSession(true);return;}}
 else{if(!session.queue.length){session.queue=reviewQueue(session.ids,progress.ratings);if(session.queue.length>1&&session.queue[0]===session.question?.wordId)[session.queue[0],session.queue[1]]=[session.queue[1],session.queue[0]];}id=session.queue.shift();}
 const choices=session.scope?.startsWith('lesson:')?session.ids.map(id=>byId.get(id)):poolFor('all');
 session.questionSerial=(session.questionSerial||0)+1;session.autoPaused=false;session.question=makeQuestion(byId.get(id),choices,session.direction);session.answered=false;session.chosen=null;session.correctAnswer=false;
}
function renderTest(){
 if(!session||!['test','learn'].includes(session.mode))return;
 const q=session.question,w=byId.get(q.wordId),learning=session.mode==='learn',mastered=learning?session.learning.mastered.length:0,finished=learning&&mastered===session.ids.length;
 paintScreen(`<main class="session ${learning?'learning-session':''}">${sessionHeader(learning?`${mastered} / ${session.ids.length} pekişti`:`Soru ${session.correct+session.wrong+(session.answered?0:1)} · ∞`,learning?mastered/session.ids.length*100:0)}<div class="session-title"><span class="session-mode-name">${learning?'LERNEN · ÖĞREN':'TESTEN · TEST'}</span><h1>${learning?'Adım adım pekiştir.':'Doğru karşılığı seç.'}</h1><p>${learning?'Her kelime için art arda iki doğru cevap.':'Dört seçenek, tek doğru karşılık.'}</p>${!learning?`<button class="session-direction" data-action="test-direction" aria-label="Soru yönünü değiştir">${session.direction==='de-tr'?'Almanca → Türkçe':'Türkçe → Almanca'} ${icon('reset')}</button>`:''}</div><section class="test-card"><div class="eyebrow">${session.direction==='de-tr'?'BU KELİMENİN TÜRKÇESİ NEDİR?':'BU KELİMENİN ALMANCASI NEDİR?'}</div><h2 tabindex="-1" class="test-prompt ${q.prompt.length>65?'long':''}" lang="${session.direction==='de-tr'?'de':'tr'}">${session.direction==='de-tr'?germanText(q.prompt):escape(q.prompt)}</h2><span class="pill">${learning?`${session.learning.streaks[w.id]} / 2 doğru`:session.direction==='de-tr'?'Almanca → Türkçe':'Türkçe → Almanca'}</span></section><div class="test-options">${q.options.map((o,i)=>`<button class="test-option ${session.answered?(o.id===w.id?'correct':session.chosen===o.id?'wrong':''):''}" data-action="test-answer" data-id="${o.id}" ${session.answered?'disabled':''}><span class="letter">${session.answered&&o.id===w.id?icon('check'):i+1}</span><span lang="${session.direction==='de-tr'?'tr':'de'}">${session.direction==='tr-de'?germanText(o.label):escape(o.label)}</span></button>`).join('')}</div>${session.answered&&session.correctAnswer&&!learning?'<span class="sr-only" role="status">Doğru cevap</span>':''}${session.answered&&(learning||!session.correctAnswer)?`<section class="test-feedback ${session.correctAnswer?'correct':'incorrect'}" role="status"><h3>${icon(session.correctAnswer?'check':'info')}${session.correctAnswer?learning&&session.learning.streaks[w.id]===2?'Bu kelime pekişti!':'Doğru!':learning?'Bu kelimeyi yeniden soracağız.':'Birlikte pekiştirelim.'}</h3><p><strong>${germanText(displayTerm(w))}</strong> → ${escape(w.tr)}</p><small lang="de">${germanText(w.exampleDe)}</small><p style="font-size:12px;margin-bottom:16px">${escape(w.exampleTr)}</p>${session.correctAnswer&&!session.autoPaused?`<div class="auto-next"><span>Sonraki soru geliyor…</span><button data-action="pause-next">Bekle ${icon('pause')}</button></div>`:''}<div class="row between"><button class="link-btn" data-action="word" data-id="${w.id}">Kelime ayrıntısı</button><button class="primary" data-action="next-question">${finished?'Turu tamamla':'Devam et'} ${icon('arrow')}</button></div></section>`:'<p class="session-instruction">Yanıtını seçerek devam et.</p><div class="keyboard-guide"><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> ile yanıtla</div>'}<div class="match-foot"><span>${session.correct} doğru</span><span>·</span><span>${session.wrong} hata</span><span>·</span><span>${learning?`${mastered} kelime pekişti`:'∞ Sınırsız test'}</span></div><button class="session-exit" data-action="exit-session">${learning?'Öğrenmeye ara ver':'Testi bitir'}</button></main>`,`question:${session.mode}:${session.scope}:${session.questionSerial}`);
}
function answerTest(id){if(!session||!['test','learn'].includes(session.mode)||session.answered||!session.question.options.some(o=>o.id===id))return;session.answered=true;session.chosen=id;const good=id===session.question.wordId;session.correctAnswer=good;session[good?'correct':'wrong']++;if(session.mode==='learn')recordLearningAnswer(session.learning,session.question.wordId,good);recordAnswer(progress,session.question.wordId,good,'test');cloud?.enqueue({kind:'answer',wordId:session.question.wordId,correct:good,mode:'test',day:dayKey()});persist();sound(good);if(good&&session.mode==='test'){renderTest();const current=session,question=session.question;setTimeout(()=>{if(session!==current||session.question!==question)return;nextQuestion();renderTest();document.querySelector('.test-prompt')?.focus({preventScroll:true});},650);return;}if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)session.autoPaused=true;renderTest();
 const current=session,question=session.question;
 if(good&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)setTimeout(()=>{if(session!==current||session.question!==question||session.autoPaused||modalRoot.children.length)return;nextQuestion();renderTest();},1600);
 else session.autoPaused=true;
}


function updateCardFace(el,flipped,w,full=false){
 el.classList.toggle(full?'flipped':'is-flipped',flipped);
 el.setAttribute('aria-pressed',String(flipped));
 el.setAttribute('aria-label',(flipped?w.tr:displayTerm(w))+'. Kartı çevir');
 el.querySelectorAll('.card-face').forEach((face,i)=>face.setAttribute('aria-hidden',String(i===0?flipped:!flipped)));
 const status=document.querySelector(full?'#flash-status':'#set-preview-region [role="status"]');
 if(status)status.textContent=`Kart ${full?session.index+1:setCardIndex+1} / ${full?session.ids.length:setLesson().ids.length}: ${flipped?w.tr:displayTerm(w)}`;
}
function renderFlash(){if(session.reviewDone){flashReview();return;}const w=byId.get(session.ids[session.index]);paintScreen(`<main class="session">${sessionHeader(`${session.index+1} / ${session.ids.length}`,(session.index+1)/session.ids.length*100)}<div class="session-title"><span class="session-mode-name">KARTEIKARTEN · KARTLAR</span><h1>Bir kelime, bir keşif.</h1><p>Anlamını görmek için karta dokun.</p></div><div class="flash-scene"><button class="flashcard ${session.flipped?'flipped':''}" data-action="flip" aria-pressed="${session.flipped}" aria-label="${escape(session.flipped?w.tr:displayTerm(w))}. Kartı çevir"><span class="flash-card-inner">${['de','tr'].map((lang,i)=>`<span class="flash-face card-face" aria-hidden="${i===0?session.flipped:!session.flipped}"><span class="set-card-label">${i===0?'ALMANCA':'TÜRKÇE'}</span><span class="flash-content"><strong lang="${lang}">${i===0?germanText(displayTerm(w)):escape(w.tr)}</strong><span class="flash-example" lang="${lang}">${i===0?germanText(w.exampleDe):escape(w.exampleTr)}</span></span><span class="set-card-hint">${icon('cards')} ${i===0?'Anlamını görmek için dokun':'Almancasını görmek için dokun'}</span></span>`).join('')}</span></button><span id="flash-status" class="sr-only" role="status" aria-live="polite">Kart ${session.index+1} / ${session.ids.length}: ${escape(session.flipped?w.tr:displayTerm(w))}</span></div>${ratingButtons(w.id,true)}<div class="flash-controls"><button class="icon-btn" data-action="flash-prev" aria-label="Önceki kelime" ${session.index===0?'disabled':''}>${icon('back')}</button><div class="row"><button class="icon-btn ${favorite(w.id)?'saved':''}" data-action="favorite" data-id="${w.id}" aria-label="Kaydet" aria-pressed="${favorite(w.id)}">${icon('bookmark')}</button><button class="icon-btn" data-action="word" data-id="${w.id}" aria-label="Ayrıntı">${icon('info')}</button></div><button class="primary" data-action="flash-next">${session.index===session.ids.length-1?'Turu bitir':'Sonraki'} ${icon('arrow')}</button></div><div class="keyboard-guide"><kbd>Space</kbd> çevir <span>·</span> <kbd>←</kbd><kbd>→</kbd> kart değiştir</div><p class="session-instruction">Her kelimeyi değerlendir. Kararsız kaldıkların ve tekrar istediklerin sonraki turda öne çıkar.</p><button class="session-exit" data-action="exit-session">Çalışmayı bitir</button></main>`,`flash:${session.scope}:${session.index}`,'question');}
function finishSession(completed=false){if(!session)return;if(session.mode==='flash'){if(session.scope?.startsWith('lesson:')){activeSet=session.scope;setCardIndex=Math.max(0,setLesson().ids.indexOf(session.ids[session.index]));setCardFlipped=false;view='set';}session=null;render();window.scrollTo(0,0);return;}const old=session;saveMatchSession();if(completed&&old.mode==='match'){progress.matchSession=null;cloud?.meta('matchSession',null);persist();}session={...old,mode:'result',previousMode:old.mode,completed};render();window.scrollTo(0,0);}
function resultPage(){
 const s=session,total=s.correct+s.wrong,accuracy=total?Math.round(s.correct/total*100):0,isLearn=s.previousMode==='learn',isSet=s.scope?.startsWith('lesson:');
 const title=s.completed?(isLearn?'Bu seti pekiştirdin!':'Çalışma tamamlandı!'):'Güzel bir adım attın.';
 const description=s.completed?(isLearn?`Bu setteki ${s.ids.length} kelimenin her birine art arda iki doğru cevap verdin.`:`Bu setteki ${s.ids.length} kelime ve ifadenin her birini doğru eşleştirdin.`):s.previousMode==='match'?'Tekrarların kaydedildi. Kaldığın yerden devam edebilirsin.':isLearn?`${s.learning.mastered.length} / ${s.ids.length} kelime bu turda pekişti. Cevapların ilerlemene eklendi.`:'Test sonuçların ilerlemene eklendi.';
 return `<main class="session"><div class="end-screen"><div class="end-medal ${s.completed?'success-pop':''}">${icon(s.completed?'trophy':'leaf')}</div><h1>${title}</h1><p>${description}</p><div class="result-stats"><div><strong>${s.correct}</strong><small>doğru cevap</small></div><div><strong>%${accuracy}</strong><small>doğruluk</small></div></div><div class="end-actions">${isSet&&!lessonProgress(lessons.find(l=>l.id===s.scope),progress).complete?`<button class="primary wide" data-action="complete-set" data-id="${s.scope}">${icon('check')} Öğrendim — seti tamamla</button>`:''}${s.completed&&s.previousMode==='match'&&isSet?'<button class="primary wide" data-action="next-lesson">'+(adjacentLesson(lessons.find(l=>l.id===s.scope))?'Sonraki sete geç ':'Öğrenme yoluna dön ')+icon('arrow')+'</button>':''}${s.previousMode==='match'&&!s.completed?'<button class="primary wide" data-action="resume">Eşleştirmeye devam et '+icon('arrow')+'</button>':'<button class="primary wide" data-action="new-round">Tekrar çalış '+icon('arrow')+'</button>'}${isSet?'<button class="secondary wide" data-action="back-to-set">Sete dön</button>':'<button class="secondary wide" data-action="end-home">Ana sayfaya dön</button>'}</div></div></main>`;
}

function syncText(){return {connecting:'Hesaba bağlanıyor…',pending:'Hesaba kaydedilmeyi bekliyor',syncing:'Hesaba kaydediliyor…',saved:'Hesabına kaydedildi',offline:'Bu cihazda kayıtlı',signin:'Hesaba giriş gerekli'}[syncState]||'Cihazda kayıtlı';}
function syncBadge(){return `<div class="sync-indicator ${syncState==='saved'?'':'pending'}"><span class="sync-dot"></span><span class="sync-text">${syncText()}</span></div>`;}
function updateSyncStatus(){document.querySelectorAll('.sync-text').forEach(el=>el.textContent=syncText());document.querySelectorAll('.sync-indicator').forEach(el=>el.classList.toggle('pending',syncState!=='saved'));}
function accountCard(){return '<p>Hesap gerekmez. İlerlemen yalnızca bu tarayıcıda saklanır.</p>';}

async function connectAccount(){account=null;cloud=null;syncState='offline';downloads=await validDownloads();}


function settings(){openModal(`<div class="modal-top"><div><span class="eyebrow">KİŞİSEL ALANIN</span><h2>Sana göre ayarla</h2></div><button class="icon-btn" data-action="close" aria-label="Kapat">${icon('close')}</button></div><p class="intro">Görünümünü seç, çalışma ritmini belirle.</p>${offlineDownloadCard()}<div class="theme-setting"><div><span class="eyebrow">GÖRÜNÜM</span><h3>Sana iyi gelen renkler</h3></div><div class="theme-options">${[['light','sun','Açık'],['dark','moon','Koyu'],['system','settings','Sistem']].map(([value,ico,label])=>`<button data-action="theme" data-value="${value}" class="${progress.settings.theme===value?'selected':''}" aria-pressed="${progress.settings.theme===value}"><span class="theme-preview theme-preview-${value}">${icon(ico)}<i></i><i></i></span><strong>${label}</strong></button>`).join('')}</div></div><div class="settings-row"><div><p>Alıştırma sesleri</p><small>Doğru ve yanlış cevaplarda kısa ses.</small></div><button class="toggle ${progress.settings.sound?'on':''}" data-action="sound-toggle" role="switch" aria-checked="${progress.settings.sound}" aria-label="Alıştırma sesleri"></button></div><details class="settings-section"><summary>${icon('globe')} Bu cihazdaki ilerleme ${icon('chevron')}</summary>${accountCard()}</details><details class="settings-section"><summary>${icon('download')} Yedekle ve geri yükle ${icon('chevron')}</summary><div class="settings-buttons"><button class="secondary wide" data-action="export">${icon('download')} İlerleme yedeğini indir</button><button class="secondary wide" data-action="import">${icon('upload')} Yedeği içe aktar</button><input id="import-file" class="hidden" type="file" accept=".json,application/json"></div></details><details class="settings-section"><summary>${icon('home')} Ana ekranına ekle ${icon('chevron')}</summary><div class="info-panel panel"><h3>Telefonunun ana ekranına ekle</h3><p style="margin-top:9px">iPhone’da Safari paylaş menüsünden <b>Ana Ekrana Ekle</b> seçeneğini kullan. Android’de tarayıcı menüsündeki <b>Ana ekrana ekle</b> veya <b>Uygulamayı yükle</b> seçeneğini seç. İlk açılış için internet gerekir.</p></div></details>`,'settings-modal');}
function exportData(){const blob=new Blob([JSON.stringify({app:'Schatz',exported:new Date().toISOString(),progress},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`Schatz-ilerleme-${dayKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('İlerleme yedeği indirildi.');}
let pendingImport=null;
async function importData(file){if(!file)return;try{if(file.size>5000000)throw new Error();const parsed=JSON.parse(await file.text());const p=parsed.progress;if(!['Schatz','WortAtlas'].includes(parsed.app)||p?.version!==1||typeof p.words!=='object'||!p.words||Array.isArray(p.words)||!p.days||Array.isArray(p.days)||!Array.isArray(p.favorites))throw new Error();for(const [id,st]of Object.entries(p.words)){if(!byId.has(id))continue;if(!st||['correct','wrong','match','test'].some(k=>!Number.isSafeInteger(st[k])||st[k]<0)||st.correct!==st.match+st.test)throw new Error();}for(const [day,value]of Object.entries(p.days)){if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isSafeInteger(value)||value<0)throw new Error();}const clean=newProgress();clean.words=Object.fromEntries(Object.entries(p.words).filter(([id])=>byId.has(id)));clean.days=p.days;clean.completedSets=Object.fromEntries(Object.entries(p.completedSets||{}).filter(([id,value])=>allLessons.some(l=>l.id===id)&&value===true));clean.favorites=[...new Set(p.favorites.filter(id=>byId.has(id)))];clean.ratings=Object.fromEntries(Object.entries(p.ratings||{}).filter(([id,v])=>byId.has(id)&&Object.hasOwn(ratingLabels,v)));clean.settings={sound:p.settings?.sound!==false,theme:['system','light','dark'].includes(p.settings?.theme)?p.settings.theme:'system'};clean.xp=0;if(p.matchSession?.ids?.length&&p.matchSession.ids.every(id=>byId.has(id))&&[0,15].includes(p.matchSession.target)){clean.matchSession={ids:[...new Set(p.matchSession.ids)],target:p.matchSession.target,title:String(p.matchSession.title||'Yedekten alınan set'),scope:typeof p.matchSession.scope==='string'?p.matchSession.scope:undefined,correct:Math.max(0,Number(p.matchSession.correct)||0),wrong:Math.max(0,Number(p.matchSession.wrong)||0)};}pendingImport=clean;openModal(`<div class="modal-top"><h2>Yedek hazır</h2><button class="icon-btn" data-action="close" aria-label="Kapat">${icon('close')}</button></div><p class="intro">${Object.keys(clean.words).length} kelimenin ilerlemesi ve ${clean.favorites.length} kaydedilen kelime bulundu. Yedek, hesabındaki ilerlemeyle birleştirilir. Aynı tekrarlar iki kez sayılmaz; mevcut ilerlemen korunur.</p><button class="primary wide" data-action="confirm-import">Yedeği yükle</button><button class="secondary wide" style="margin-top:10px" data-action="close">Vazgeç</button>`);}catch{toast('Bu dosya geçerli bir Schatz ilerleme yedeği değil.');}}
function applyTheme(value=progress?.settings?.theme||'system'){
 const dark=value==='dark'||value==='system'&&window.matchMedia?.('(prefers-color-scheme: dark)').matches;
 document.documentElement.dataset.theme=dark?'dark':'light';
 try{localStorage.setItem('wortatlas-theme',value);}catch{}
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#191721':'#f5f2ff');
}
function isOffline(){return navigator.onLine===false||offlineCatalog;}
function availableOffline(category){return !!downloads[chapterKey(activeCourse,category)];}
function studyAvailable(word){return !!word?.de;}
function offlineBanner(){return isOffline()?`<div class="offline-banner" role="status">${icon('download')}<span><strong>Çevrimdışı çalışıyorsun</strong><small>${Object.keys(downloads).length} bölüm cihazında · ${syncPending?syncPending+' değişiklik eşitlenmeyi bekliyor':'İlerlemen bu cihazda saklanır'}</small></span><button class="link-btn" data-action="downloads">İndirilenler</button></div>`:'';}
function offlineUnitButton(){return '';}
function ratingsBar(ids){const s=ratingSummary(ids,progress.ratings);return `<div class="rating-overview"><div class="rating-counts"><span class="rating-known"><b>${s.known}</b> Biliyorum</span><span class="rating-unsure"><b>${s.unsure}</b> Kararsızım</span><span class="rating-repeat"><b>${s.repeat}</b> Tekrar</span></div><div class="rating-track" aria-hidden="true"><span class="rating-known" style="width:${s.known/ids.length*100}%"></span><span class="rating-unsure" style="width:${s.unsure/ids.length*100}%"></span><span class="rating-repeat" style="width:${s.repeat/ids.length*100}%"></span></div><p>${s.new?s.new+' kelime henüz değerlendirilmedi.':'Tüm kelimeleri değerlendirdin.'}</p></div>`;}
function ratingButtons(id,full=false){return `<div class="card-rating" role="group" aria-label="Bu kelimeyi ne kadar biliyorsun?">${[['repeat','reset'],['unsure','info'],['known','check']].map(([rating,ico])=>`<button class="rate-${rating} ${progress.ratings?.[id]===rating?'chosen':''}" data-action="rate-card" data-id="${id}" data-value="${rating}" data-full="${full}" aria-pressed="${progress.ratings?.[id]===rating}">${icon(ico)}<span>${ratingLabels[rating]}</span></button>`).join('')}</div>`;}
function rateCard(id,value,full){
 if(!ratingLabels[value]||!allowedWordIds().has(id))return;
 progress.ratings||={};progress.ratings[id]=value;cloud?.enqueue({kind:'rating',wordId:id,value});persist();
 if(full&&session?.mode==='flash'){
  if(session.index===session.ids.length-1){session.reviewDone=true;renderFlash();}
  else{session.index++;session.flipped=false;renderFlash();}
 }else{if(setCardIndex<setLesson().ids.length-1)setCardIndex++;setCardFlipped=false;render();animateIn('#set-preview-region .set-preview','question');}
}
function focusSet(){const l=setLesson();if(!l)return;const ids=focusIds(l.ids,progress.ratings);if(!ids.length){toast('Bu setteki tüm kelimeleri biliyorum olarak işaretledin. Kartlardan tümünü tekrar edebilirsin.');return;}config={mode:'flash',scope:l.id,target:0,direction:'de-tr',limit:'all',focus:true};startSession();}
function flashReview(){const ids=session.baseIds||session.ids,remaining=focusIds(ids,progress.ratings);root.innerHTML=`<main class="session">${sessionHeader('Kart turu tamamlandı',100)}<div class="end-screen card-review"><div class="end-medal success-pop">${icon('cards')}</div><span class="eyebrow">KENDİ RİTMİNDE</span><h1>${remaining.length?'Şimdi kalanlara odaklan.':'Hepsini biliyorsun!'}</h1><p>${remaining.length?`${ids.length} kelimeden ${ids.length-remaining.length} tanesini biliyorum olarak işaretledin. Kalan ${remaining.length} kelimeyle devam edebilirsin.`:'Hazırsan seti tamamlandı olarak işaretleyebilirsin.'}</p>${ratingsBar(ids)}<div class="end-actions">${remaining.length?`<button class="primary wide" data-action="flash-focus">${icon('reset')} Kalan ${remaining.length} kelimeyi çalış</button>`:''}<button class="secondary wide" data-action="flash-all">Tüm kartları tekrar gör</button>${!remaining.length&&session.scope?.startsWith('lesson:')?`<button class="primary wide" data-action="complete-set" data-id="${session.scope}">Öğrendim — seti tamamla ${icon('check')}</button>`:''}<button class="link-btn" data-action="exit-session">Sete dön</button></div></div></main>`;}
function earnedBadges(){const state=courseState();return parts.flatMap(p=>p.units).filter(u=>groupProgress(u,state).complete);}
function badgeGallery(){const earned=earnedBadges();return `<section class="badge-gallery"><div class="section-title"><div><span class="eyebrow">KÜÇÜK ZAFERLERİN</span><h2>Bölüm rozetlerin</h2></div><span class="pill">${earned.length} kazanıldı</span></div>${earned.length?`<div class="badge-grid">${earned.map(u=>`<div class="chapter-badge theme-${u.group}"><span class="badge-seal">${icon(u.icon||'star')}</span><strong>${escape(u.title)}</strong><small>${u.lessons.length} set tamamlandı</small></div>`).join('')}</div>`:`<div class="badge-empty"><span class="badge-seal">${icon('trophy')}</span><p>İlk bölümünü tamamla.<br><strong>İlk rozetin burada seni bekliyor.</strong></p></div>`}</section>`;}
function celebration(){return `<div class="celebration" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>`;}
function downloadRows(){
 const q=normalize(downloadQuery),groups=parts.map(p=>({...p,shown:p.units.filter(u=>!q||normalize(u.title+' '+p.title).includes(q))})).filter(p=>p.shown.length);
 return groups.length?groups.map(p=>`<details class="download-group" ${q||parts.length===1?'open':''}><summary><span>${escape(p.title)}</span><small>${p.shown.length} bölüm</small>${icon('chevron')}</summary>${p.shown.map(u=>{const key=chapterKey(activeCourse,u.id),item=downloads[key],busy=downloading===key;return `<article class="download-row ${item?'ready':''}"><span class="download-symbol">${icon(item?'check':u.icon||'book')}</span><div><strong>${escape(u.title)}</strong><small>${u.count} kelime · ${u.lessons.length} set${item?' · Hazır':''}</small></div><button class="${item?'icon-btn':'secondary'}" data-action="${item?'remove-download':'download-chapter'}" data-id="${u.id}" ${downloading||!offlineSupported()||(!item&&isOffline())?'disabled':''} aria-label="${escape(u.title)} ${item?'indirmesini kaldır':'bölümünü indir'}">${busy?'<span class="download-spinner"></span>':icon(item?'close':'download')}${item?'':busy?'İniyor':'İndir'}</button></article>`;}).join('')}</details>`).join(''):`<div class="topic-empty">${icon('search')}<h3>Bölüm bulunamadı.</h3><p>Başka bir konu adıyla aramayı dene.</p></div>`;
}

let allDownloadPercent=0,allDownloadMessage='';
function offlineDownloadCard(){
 const complete=byCategory.size>0&&courses.every(course=>course.data.categories.every(c=>downloads[chapterKey(course.id,c.id)])),busy=downloading==='all';
 return `<section class="panel" style="margin:0 0 24px;padding:22px;border:1px solid var(--line);border-radius:20px">
 <h3 style="font-size:21px;margin:0 0 10px">${icon('download')} Çevrimdışı kullanım</h3>
 <p style="font-size:14px;line-height:1.6;color:var(--muted);margin:0 0 16px">Tek dokunuşla tüm bölümler, kelimeler ve görseller cihazına insin. Kart, test ve eşleştirmeyi internetsiz kullan.</p>
 <button class="primary wide" data-action="download-all" style="min-height:54px;justify-content:center" ${downloading||!offlineSupported()||navigator.onLine===false?'disabled':''}>${icon(complete?'check':'download')} ${busy?'İndiriliyor…':complete?'İndirilenleri güncelle':'Tüm uygulamayı indir'}</button>
 <p id="all-download-status" role="status" aria-live="polite" style="font-size:13px;margin-top:12px">${busy?allDownloadMessage+' · %'+allDownloadPercent:complete?'✓ Tüm uygulama bu cihazda çevrimdışı hazır.':'İlk indirme için internet bağlantısı gerekir.'}</p>
 ${busy?`<progress id="all-download-progress" value="${allDownloadPercent}" max="100" style="width:100%;accent-color:var(--green)" aria-label="İndirme ilerlemesi"></progress>`:''}
 ${!offlineSupported()?'<p class="form-help">İndirmek için siteyi Safari veya Chrome’da aç.</p>':''}
 ${Object.keys(downloads).length?`<button class="link-btn" data-action="remove-all-downloads" ${downloading?'disabled':''} style="margin-top:12px">İndirilenleri cihazdan kaldır</button>`:''}
 <p class="form-help" style="margin-top:14px">İlerlemen cihazda saklanır.</p>
 </section>`;
}
function showDownloads(){openModal(`<div class="modal-top"><h2>Uygulamayı indir</h2><button class="icon-btn" data-action="close" aria-label="Kapat">${icon('close')}</button></div>${offlineDownloadCard()}`,'downloads-modal');}
async function manageAllDownloads(remove=false){
 if(downloading)return;
 downloading='all';allDownloadPercent=0;allDownloadMessage=remove?'İndirilenler kaldırılıyor':'İndirme başlıyor';showDownloads();
 try{
 downloads=remove?await removeEverything():await downloadEverything((percent,message)=>{
 allDownloadPercent=percent;allDownloadMessage=message;
 const status=document.getElementById('all-download-status'),bar=document.getElementById('all-download-progress');
 if(status)status.textContent=message+' · %'+percent;if(bar)bar.value=percent;
 });
 toast(remove?'İndirilen dosyalar kaldırıldı. İlerlemen korundu.':'Tüm uygulama çevrimdışı kullanıma hazır.');
 }catch(e){toast(e.name==='QuotaExceededError'?'Cihazda yeterli boş alan yok.':'İndirme tamamlanamadı. İnternete bağlıyken tekrar dene.');}
 finally{downloading=null;downloads=await validDownloads();if(modalRoot.querySelector('.downloads-modal'))showDownloads();else if(modalRoot.querySelector('.settings-modal'))settings();if(!session)render();}
}
async function manageDownload(category,remove=false){
 if(downloading)return;
 downloading=chapterKey(activeCourse,category);const course=activeCourse;showDownloads();
 try{downloads=remove?await removeDownload(account,course,category):await downloadChapter(account,course,category);toast(remove?'Bölüm bu cihazdan kaldırıldı. İlerlemen korundu.':'Bölüm çevrimdışı hazır.');}
 catch(e){toast(e.name==='QuotaExceededError'?'Cihazda yer kalmadı. Kullanmadığın bir indirmeyi kaldır.':'İndirme tamamlanamadı. Bağlantını ve tarayıcı depolama iznini kontrol et.');}
 finally{downloading=null;if(modalRoot.querySelector('.downloads-modal'))showDownloads();if(!session)render();}
}

async function clickAction(e){const el=e.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action,id=el.dataset.id;
 switch(a){
 case 'course':
  if(id!==activeCourse&&courseViews.includes(view)){
   navigate(view,null,id);
   document.querySelector('.level-picker [aria-pressed="true"]')?.focus({preventScroll:true});
  }
  break;
 case 'word-chip':wordFilter=id;visible=40;refreshList();break;
 case 'review-start':config={mode:'flash',scope:'review',target:0,direction:'de-tr',limit:'all'};startSession();break;
 case 'theme':progress.settings.theme=el.dataset.value;cloud?.meta('theme',el.dataset.value);persist();applyTheme();settings();break;
 case 'downloads':showDownloads();break;
 case 'download-all':await manageAllDownloads();break;
 case 'remove-all-downloads':await manageAllDownloads(true);break;
 case 'download-chapter':await manageDownload(id);break;
 case 'remove-download':await manageDownload(id,true);break;
 case 'rate-card':rateCard(id,el.dataset.value,el.dataset.full==='true');break;
 case 'focus-set':focusSet();break;
 case 'flash-focus':session.ids=focusIds(session.baseIds||session.ids,progress.ratings);if(!session.ids.length)return;session.index=0;session.flipped=false;session.reviewDone=false;renderFlash();break;
 case 'flash-all':session.ids=[...(session.baseIds||session.ids)];session.index=0;session.flipped=false;session.reviewDone=false;renderFlash();break;
 case 'nav':navigate(el.dataset.view);break;case 'open-part':openPart(id);break;case 'open-unit':openUnit(id);break;case 'unit-picker':showUnitPicker();break;case 'locked':toast(el.dataset.message||'Önce bir önceki seti tamamla.');break;case 'complete-set':completeSet(id||session?.scope||activeSet);break;case 'continue-path':{const {unit}=pathSelection(),next=lessons[unit.lessons.at(-1).number];if(next)openPart(next.source);else navigate('learn');break;}case 'lesson':showLesson(id);break;
 case 'set-start':startSet(el.dataset.mode);break;
 case 'set-flip':setCardFlipped=!setCardFlipped;updateCardFace(el,setCardFlipped,byId.get(setLesson().ids[setCardIndex]));break;
 case 'set-prev':case 'set-next':setCardIndex=Math.max(0,Math.min(setLesson().ids.length-1,setCardIndex+(a==='set-next'?1:-1)));setCardFlipped=false;updateSetPreview(e);break;

 case 'set-share':shareSet();break;
 case 'share-words':await shareWords();break;
 case 'copy-words':await copySetContent(lessonShareText(setLesson(),poolFor(activeSet),courseLabel()));break;
 case 'copy-set-link':await copySetContent(`${location.origin}${location.pathname}#${lessonRoute(setLesson())}`);break;
 case 'back-to-set':{const scope=session.scope;session=null;showLesson(scope);break;}
 case 'next-lesson':{const current=lessons.find(l=>l.id===session?.scope),next=current?adjacentLesson(current):courseState().current;session=null;if(next)showLesson(next.id);else navigate('learn');break;}case 'category':navigate('category',id);break;case 'group':filterGroup=id;render();break;case 'word':showWord(id);break;case 'sync-retry':cloud?.refresh();break;case 'favorite':toggleFavorite(id);break;case 'close':closeModal();break;case 'settings':settings();break;case 'setup':setup(el.dataset.mode,el.dataset.category);break;case 'config':config[el.dataset.key]=el.dataset.value;if(el.dataset.key==='direction')testDirection=el.dataset.value;renderSetup();break;case 'start':startSession();break;case 'resume':resumeMatch();break;case 'match-tile':selectMatch(el,e);break;case 'test-direction':if(session?.mode==='test'){session.autoPaused=true;testDirection=session.direction=session.direction==='de-tr'?'tr-de':'de-tr';nextQuestion();renderTest();}break;case 'pause-next':if(session){session.autoPaused=true;renderTest();}break;case 'test-answer':answerTest(id);break;case 'next-question':nextQuestion();renderTest();window.scrollTo({top:0,behavior:'smooth'});break;case 'exit-session':finishSession();break;case 'end-home':session=null;navigate('learn');break;case 'new-round':{const mode=session.previousMode,scope=session.scope;session=null;if(scope?.startsWith('lesson:')){activeSet=scope;view='set';startSet(mode);}else{render();setup(mode,scope);}break;}case 'flip':if(session?.mode==='flash'){session.flipped=!session.flipped;updateCardFace(el,session.flipped,byId.get(session.ids[session.index]),true);}break;case 'flash-prev':session.index=Math.max(0,session.index-1);session.flipped=false;renderFlash();break;case 'flash-next':if(session.index===session.ids.length-1)session.reviewDone=true;else session.index++;session.flipped=false;renderFlash();break;case 'more':visible+=40;refreshList();break;case 'clear-filters':query='';wordFilter='all';if(view!=='category')category=null;render();break;case 'sound-toggle':progress.settings.sound=!progress.settings.sound;cloud?.meta('sound',progress.settings.sound);persist();el.classList.toggle('on',progress.settings.sound);el.setAttribute('aria-checked',progress.settings.sound);break;case 'export':exportData();break;case 'import':document.querySelector('#import-file').click();break;case 'confirm-import':if(pendingImport){if(cloud)cloud.importProgress(pendingImport);else {progress._favorites||=Object.fromEntries(progress.favorites.map(id=>[id,true]));for(const op of seedOperations(pendingImport))applyOperation(progress,op);}pendingImport=null;persist();closeModal();render();toast('Yedek yüklendi. İlerlemen hazır.');}break;}
}
document.addEventListener('click',clickAction);
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#learn"]');if(a){e.preventDefault();navigate('learn');}});
document.addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))closeModal();});
document.addEventListener('input',e=>{if(e.target.id==='download-search'){downloadQuery=e.target.value;document.querySelector('#download-results').innerHTML=downloadRows();}if(e.target.id==='word-search'){query=e.target.value;visible=40;refreshList();}});
document.addEventListener('change',e=>{const el=e.target;switch(el.id){case 'category-filter':category=el.value==='all'?null:el.value;visible=40;refreshList();break;case 'word-filter':wordFilter=el.value;visible=40;refreshList();break;case 'word-sort':sort=el.value;refreshList();break;case 'study-scope':config.scope=el.value;renderSetup();break;case 'import-file':importData(el.files[0]);break;}});
document.addEventListener('keydown',e=>{if(!session||modalRoot.children.length||e.ctrlKey||e.metaKey||e.altKey||e.repeat||['INPUT','TEXTAREA','SELECT','A','SUMMARY'].includes(e.target?.tagName))return;if(session.mode==='flash'&&!session.reviewDone){if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();session.flipped=!session.flipped;const card=document.querySelector('.flashcard');if(card)updateCardFace(card,session.flipped,byId.get(session.ids[session.index]),true);}else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')session.index=Math.max(0,session.index-1);else if(session.index===session.ids.length-1)session.reviewDone=true;else session.index++;session.flipped=false;renderFlash();}}else if(['test','learn'].includes(session.mode)){if(!session.answered&&/^[1-4]$/.test(e.key)){e.preventDefault();const o=session.question.options[Number(e.key)-1];if(o)answerTest(o.id);}else if(session.answered&&e.key==='Enter'&&e.target?.tagName!=='BUTTON'){e.preventDefault();nextQuestion();renderTest();window.scrollTo({top:0,behavior:'smooth'});}}});
document.addEventListener('keydown',e=>{const modal=modalRoot.querySelector('.modal');if(!modal)return;if(e.key==='Escape'){closeModal();return;}if(e.key==='Tab'){const list=[...modal.querySelectorAll('button:not(:disabled),a[href],summary,input:not(.hidden),select,[tabindex="0"]')].filter(el=>el.getClientRects().length>0);if(!list.length)return;const first=list[0],last=list.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===modal)){e.preventDefault();last.focus();}else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===modal)){e.preventDefault();first.focus();}}});
window.addEventListener('popstate',()=>{saveMatchSession();closeModal(false);fromHash();});
window.addEventListener('beforeunload',saveMatchSession);
try{
 const loaded=await loadCatalogs();offlineCatalog=loaded.offline;
 setCatalogs(loaded.catalogs[0]);
 let savedCourse;
 try{savedCourse=localStorage.getItem('wortatlas-course');}catch{}
 selectCourse(courses.some(c=>c.id===savedCourse)?savedCourse:'testdaf');
 progress=cleanProgress(loadProgress());persist();try{applyTheme(localStorage.getItem('wortatlas-theme-v20')?(localStorage.getItem('wortatlas-theme')||progress.settings.theme):'light');}catch{applyTheme();}await connectAccount();try{if(!localStorage.getItem('wortatlas-theme-v20')){localStorage.setItem('wortatlas-theme-v20','1');progress.settings.theme='light';cloud?.meta('theme','light');persist();applyTheme();}}catch{}ready=true;fromHash();
 window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change',()=>applyTheme());
 window.addEventListener('offline',()=>{if(!session&&!modalRoot.children.length)render();});
 window.addEventListener('online',async()=>{if(offlineCatalog){try{const loaded=await loadCatalogs();if(!loaded.offline){offlineCatalog=false;setCatalogs(loaded.catalogs[0]);selectCourse(activeCourse);}}catch{}}if(!session&&!modalRoot.children.length)render();});
}catch(e){root.innerHTML=`<div class="loading"><img class="schatz-logo" src="./schatz-logo.png" alt="Schatz" width="170" height="78"><p>Kelimeler yüklenemedi. Bağlantını kontrol edip yeniden dene.</p><button class="primary" onclick="location.reload()">Yeniden dene</button></div>`;console.error(e);}

