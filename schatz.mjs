import {labels, buildCourse, queue, storageKey, readStats, number} from './model.mjs';
import {icon} from './icons.mjs';
import {
  modes, modeButtons, shell, studyPage, emptyLevel, topicList, topicPicker, wordCell, library,
  results, filters, filtered, detail, saveButton, progressPage, dialogShell
} from './ui.mjs';
import {Practice} from './practice.mjs';
import {Classic, formats, savedMatch, canPair} from './classic.mjs';
import {buildDeck} from './vendor/studydeck.mjs';

const app = document.querySelector('#app');
const modal = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const courses = new Map(), cache = new Map();
const ctx = {alternate:{cards:false,test:false,match:false}};
let practice, notifyTimer, savedTop = 0;
let stored = true;
let nextRefresh = 0;

function notify(message) {
  clearTimeout(notifyTimer);
  toast.textContent=message;
  toast.classList.add('visible');
  notifyTimer=setTimeout(()=>toast.classList.remove('visible'),2700);
}
function get(key) {
  try {return localStorage.getItem(key);} catch {return null;}
}
function put(key,value) {
  try {localStorage.setItem(key,value);} catch {
    if (stored) notify('Tarayıcıya kayıt yapılamıyor. İlerlemen yalnızca bu sekmede tutulacak.');
    stored=false;
  }
}
const save = () => put(storageKey(ctx.course.id),JSON.stringify(ctx.stats));

function closeDialog() {
  if (modal.open) modal.close();
  modal.innerHTML='';
}
function showDialog(content) {
  modal.innerHTML=content;
  if (!modal.open) modal.showModal();
}
function scheduleRefresh() {
  // Keep the dashboard current without repeatedly replacing a focused screen.
  const now = new Date();
  nextRefresh = new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime();
  for (const card of Object.values(ctx.stats.cards)) {
    const due = Date.parse(card.due);
    if (due > now && due < nextRefresh) nextRefresh = due;
  }
}
function render() {
  scheduleRefresh();
  ctx.resume=savedMatch(ctx.course,ctx.stats);
  const page=ctx.view==='progress'?progressPage:ctx.view==='words'?library:studyPage;
  const content=ctx.course.words.length?page(ctx):emptyLevel(ctx.view,ctx.course);
  app.innerHTML=shell(ctx,content);
  document.title=`${ctx.course.label} · Schatz`;
  document.querySelector('meta[name="theme-color"]').content=
    document.documentElement.dataset.theme==='dark'?'#0d0f1c':'#f6f7fc';
  alignSelection();
}
function alignSelection() {
  const list=modal.querySelector('.topic-list');
  const strip=app.querySelector('.set-strip');
  const item=list?.querySelector('[aria-current]');
  const active=strip?.querySelector('[aria-current]');
  if (item && list.clientHeight) list.scrollTop=item.offsetTop-(list.clientHeight-item.offsetHeight)/2;
  if (active && strip.clientWidth) strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
}
function route() {
  practice?.stop();
  practice=null;
  closeDialog();
  const [page,level,param,position]=location.hash.slice(1).split('/');
  const view=page==='progress'?'progress':['words','category','saved'].includes(page)?'words':'study';
  const storedLevel=get('schatz:course');
  let id=courses.has(level)?level:courses.has(storedLevel)?storedLevel:'testdaf';
  // Shared links from the first release used #set/source/category/number.
  if ((!courses.has(level) && page==='set') || page==='path' || page==='category') id='testdaf';
  const course=courses.get(id);
  if (!cache.has(id)) cache.set(id,readStats(course,get));
  const stats=cache.get(id);
  const last=get('schatz:place:'+id)?.split('/') || [];
  const targeted=['set','topic','path'].includes(page) && course.byTopic.has(param);
  const topic=course.byTopic.get(targeted?param:last[0]) || course.topics[0];
  const raw=targeted?(page==='set'?Number(position)-1:-1):Number(last[1]);
  const setIndex=raw===-1 || topic?.sets[raw]?raw:0;
  if (view==='study' && topic) put('schatz:place:'+id,topic.id+'/'+setIndex);
  const filter=page==='saved'?'saved':Object.hasOwn(filters,param)?param:'all';
  const category=page==='category'?level:position;
  Object.assign(ctx,{view,course,stats,topic,setIndex,filter,visible:40,query:'',hiddenSide:'',
    options:false,limit:'all',reverse:get('schatz:reverse')==='true',shuffle:get('schatz:shuffle')==='true',
    category:course.byTopic.has(category)?category:''});
  put('schatz:course',id);
  if (!location.hash) history.replaceState(null,'',`#study/${id}`);
  render();
  window.scrollTo(0,0);
}
function currentPool() {
  if (ctx.view==='words') return filtered(ctx);
  if (ctx.view==='study') return ctx.setIndex<0?ctx.topic.words:ctx.topic.sets[ctx.setIndex];
  return ctx.course.words;
}

function play(mode) {
  if (!Object.hasOwn(modes,mode)) return;
  const {course,view,topic,setIndex,reverse,shuffle,limit}=ctx;
  const words=currentPool();
  if (!words.length) return;
  const classic=!ctx.alternate[mode] && Object.hasOwn(formats,mode);
  const scope=view==='study'?topic.id+'/'+setIndex:view==='words'?ctx.filter+'/'+ctx.category:'all';
  const name=view==='study'?topic.title+(setIndex<0?'':' · Set '+(setIndex+1)):
    course.label+' · '+(view==='words'?(ctx.query?'Arama sonuçları':filters[ctx.filter]):'Tüm kelimeler');
  const max=mode==='race'||(!classic&&mode==='test')?20:words.length;
  const count=Math.min(max,limit==='all'?words.length:Number(limit));
  const source=buildDeck(words,null,shuffle||(!classic&&mode!=='cards')).slice(0,count);
  if (mode==='match'&&!canPair(source)) {
    notify('Eşleştirme için karşılıkları farklı en az iki kelime gerekli.');
    return;
  }
  const choices=words.length<5?course.words:words;
  launch({name,scope,originalMode:mode,classic,source,choices,reverse});
}
function launch(options) {
  closeDialog();
  savedTop=window.scrollY;
  window.scrollTo(0,0);
  const Session=options.classic?Classic:Practice;
  practice=new Session({
    host:app, course:ctx.course, stats:ctx.stats, save, shuffle:false, reverse:false, ...options,
    exit:()=>{
      practice=null;
      render();
      window.scrollTo(0,savedTop);
    }
  });
}
function refreshWords() {
  const container=document.querySelector('#results');
  if (container) container.innerHTML=results(ctx);
}
function bookmark(id) {
  const {course,stats}=ctx;
  if (!course.byId.has(id)) return;
  const existing=stats.saved.indexOf(id);
  if (existing<0) stats.saved.push(id);
  else stats.saved.splice(existing,1);
  save();
  document.querySelectorAll('[data-a="save"]').forEach(btn=>{
    if (btn.dataset.id===id) btn.outerHTML=saveButton(id,stats);
  });
  if (!practice && ctx.view==='words' && ctx.filter==='saved') refreshWords();
  notify(existing<0?'Kelime kaydedildi':'Kaydedilenlerden kaldırıldı');
}
function updateFilter() {
  ctx.visible=40;
  ctx.limit='all';
  const url=`#words/${ctx.course.id}/${ctx.filter}${ctx.category?'/'+ctx.category:''}`;
  history.replaceState(null,'',url);
  render();
}
function click(event) {
  const el=event.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const {a,id}=el.dataset;
  if (a==='save') return bookmark(id);
  if (practice) return practice.act(a,id);
  const {course,stats}=ctx;
  switch (a) {
    case 'theme': {
      const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
      document.documentElement.dataset.theme=theme;
      put('schatz:theme',theme);
      render();break;
    }
    case 'close':closeDialog();break;
    case 'topics':
      showDialog(dialogShell(course.id==='testdaf'?'Konular':'Üniteler',topicPicker(ctx)));
      alignSelection();
      break;
    case 'hide-language':
      ctx.hiddenSide=ctx.hiddenSide===id?'':id;
      if (ctx.view==='words') refreshWords();
      else render();
      break;
    case 'reveal':
      if (course.byId.has(id)) el.outerHTML=wordCell(course.byId.get(id),ctx.hiddenSide);
      break;
    case 'play':play(id);break;
    case 'options':
      ctx.options=!ctx.options;
      document.querySelector('#options').hidden=!ctx.options;
      document.querySelector('[aria-controls="options"]').setAttribute('aria-expanded',String(ctx.options));
      if (!ctx.options) document.querySelector('[aria-controls="options"]').focus({preventScroll:true});
      break;
    case 'goal':
      showDialog(dialogShell('Günlük hedef',`<p class="dialog-desc">Her gün kaç farklı kelime çalışmak istersin?</p>
        <div class="goal-options">${[5,10,15,20,30,40].map(n=>`<button data-a="set-goal" data-id="${n}" aria-pressed="${n===stats.goal}">${n} kelime</button>`).join('')}</div>`));break;
    case 'set-goal':stats.goal=Number(id);save();closeDialog();render();break;
    case 'daily': {
      const {daily}=queue(course,stats);
      if (daily.length) launch({originalMode:'cards',source:daily,name:course.label+' · Akıllı tekrar',scope:'daily'});
      else notify('Tüm tekrarların güncel.');
      break;
    }
    case 'resume': {
      const resume=savedMatch(course,stats);
      if (resume) launch({classic:true,originalMode:'match',name:resume.name,scope:resume.scope,
        source:resume.ids.map(id=>course.byId.get(id)),resume});
      break;
    }
    case 'filter':ctx.filter=id;updateFilter();break;
    case 'clear':ctx.filter='all';ctx.category='';ctx.query='';updateFilter();break;
    case 'more':ctx.visible+=40;refreshWords();break;
    case 'word':showDialog(detail(ctx,course.byId.get(id)));break;
    case 'reload':location.reload();break;
  }
}
function change({target}) {
  switch (target.id) {
    case 'category':ctx.category=target.value;updateFilter();return;
    case 'direction':ctx.reverse=target.value==='tr';put('schatz:reverse',String(ctx.reverse));break;
    case 'limit':ctx.limit=target.value;break;
    case 'shuffle':ctx.shuffle=target.checked;put('schatz:shuffle',String(ctx.shuffle));break;
    default:{
      const key=target.dataset.mode;
      if (!Object.hasOwn(ctx.alternate,key)) return;
      ctx.alternate[key]=target.checked;
      app.querySelector('.mode-area').outerHTML=modeButtons(ctx,currentPool().length);
      document.getElementById(target.id)?.focus({preventScroll:true});
      return;
    }
  }
  document.querySelector('[aria-controls="options"]')?.toggleAttribute('data-custom',ctx.reverse||ctx.shuffle||ctx.limit!=='all'||Object.values(ctx.alternate).some(Boolean));
}
function keydown(e) {
  if (!practice || modal.open || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key==='Escape') {practice.act('exit');return;}
  if (practice.done || practice.paused) return;
  if (practice.mode==='cards') {
    if (e.code==='Space' && e.target.tagName!=='BUTTON') {e.preventDefault();practice.act('flip');}
    if (/^[1-4]$/.test(e.key)) practice.act('grade',e.key);
  } else if (practice.mode!=='match') {
    if (practice.answered && e.key==='Enter' && e.target.tagName!=='BUTTON') practice.act('next');
    if (/^[1-4]$/.test(e.key)) practice.act('answer',String(Number(e.key)-1));
  }
}

// Draw the highlight at the contact point. CSS also handles touch and keyboard focus.
const effects=matchMedia('(prefers-reduced-motion: no-preference)');
function highlight({target,clientX,clientY}) {
  if (!effects.matches) return;
  const mode=target.closest('.mode');
  if (!mode) return;
  const box=mode.getBoundingClientRect();
  mode.style.setProperty('--x',(clientX-box.left)+'px');
  mode.style.setProperty('--y',(clientY-box.top)+'px');
}
app.addEventListener('pointermove',highlight,{passive:true});
app.addEventListener('pointerdown',highlight,{passive:true});
document.addEventListener('click',click);
document.addEventListener('change',change);
document.addEventListener('keydown',keydown);
document.addEventListener('input',e=>{
  if (e.target.id==='search') {ctx.query=e.target.value;ctx.limit='all';ctx.visible=40;refreshWords();}
  if (e.target.id==='find-topic') {
    const list=e.target.closest('.picker').querySelector('.topic-list');
    list.innerHTML=topicList(ctx,e.target.value);
    list.scrollTop=0;
  }
});
modal.addEventListener('click',e=>{
  if (e.target.closest('a[href]')) {
    modal.close();
    return;
  }
  if (e.target!==modal) return;
  const r=modal.getBoundingClientRect();
  if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closeDialog();
});
try {
  const res=await fetch('./data.json');
  if (!res.ok) throw Error('Kelime dosyası alınamadı');
  const data=await res.json();
  for (const id of Object.keys(labels)) courses.set(id,buildCourse(id,data));
  route();
  window.addEventListener('hashchange',route);
  window.addEventListener('resize',alignSelection);
  function refreshDue() {
    if (document.hidden || practice || modal.open || Date.now()<nextRefresh) return;
    if (ctx.view==='words' && ctx.filter==='due') {scheduleRefresh();refreshWords();}
    else if (['study','progress'].includes(ctx.view) && !app.contains(document.activeElement)) render();
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && practice?.timed && !practice.paused) practice.pause();
    refreshDue();
  });
  setInterval(refreshDue,10000);
  if ('serviceWorker' in navigator && window.isSecureContext) {
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener('controllerchange',()=>{
        if (!practice && !modal.open && !ctx.query && !document.hidden) location.reload();
        else notify('Yeni sürüm hazır. Çalışman bitince sayfayı yenileyebilirsin.');
      },{once:true});
    }
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>notify('Çevrimdışı kullanım açılamadı.'));
  }
} catch (error) {
  console.error(error);
  app.innerHTML=`<div class="loading">Kelimeler yüklenemedi. Bağlantını kontrol et.<button class="primary" data-a="reload">Yeniden dene</button></div>`;
}
