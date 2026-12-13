import {labels, buildCourse, queue, storageKey, readStats, number} from './model.mjs';
import {icon} from './icons.mjs';
import {
  esc, modes, shell, home, emptyLevel, topicList, topicPage, setPage, library,
  results, filters, filtered, detail, saveButton, progressPage, dialogShell
} from './ui.mjs';
import {Practice} from './practice.mjs';
import {buildDeck} from './vendor/studydeck.mjs';

const app = document.querySelector('#app');
const modal = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const courses = new Map(), cache = new Map();
const ctx = {};
let practice, setup, notifyTimer, savedTop = 0;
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
  setup=null;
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
  const pages={study:home,topic:topicPage,set:setPage,words:library,progress:progressPage};
  const content=ctx.course.words.length?pages[ctx.view](ctx):emptyLevel(ctx.view,ctx.course);
  app.innerHTML=shell(ctx,content);
  document.title=`${ctx.course.label} · Schatz`;
  document.querySelector('meta[name="theme-color"]').content=
    document.documentElement.dataset.theme==='dark'?'#121524':'#f8f9fd';
}
function route() {
  practice?.stop();
  practice=null;
  closeDialog();
  const [page,level,param,position]=location.hash.slice(1).split('/');
  let view=['study','progress','topic','set','words'].includes(page)?page:page==='saved'?'words':'study';
  const storedLevel=get('schatz:course');
  let id=courses.has(level)?level:courses.has(storedLevel)?storedLevel:'testdaf';
  // Existing shared TestDaF set links use #set/source/category/number.
  if ((!courses.has(level) && view==='set') || page==='path' || page==='category') id='testdaf';
  const course=courses.get(id);
  if (!cache.has(id)) cache.set(id,readStats(course,get));
  const stats=cache.get(id);
  const topic=course.byTopic.get(param);
  const setIndex=Number(position)-1;
  if (page==='path' && topic) view='topic';
  if (page==='category') view='words';
  if ((view==='set'||view==='topic') && !topic) view='study';
  if (view==='set' && !topic.sets[setIndex]) view='topic';
  const filter=page==='saved'?'saved':Object.hasOwn(filters,param)?param:'all';
  const category=page==='category'?level:position;
  const allTopics=ctx.allTopics && ctx.course?.id===id;
  Object.assign(ctx,{view,course,stats,allTopics,topic,setIndex,filter,visible:40,query:'',
    category:course.byTopic.has(category)?category:''});
  put('schatz:course',id);
  if (!location.hash) history.replaceState(null,'',`#study/${id}`);
  render();
  window.scrollTo(0,0);
}

function currentPool() {
  if (ctx.view==='set') return ctx.topic.sets[ctx.setIndex];
  if (ctx.view==='topic') return ctx.topic.words;
  if (ctx.view==='words') return filtered(ctx);
  return ctx.course.words;
}
function scopes() {
  const {course,stats}=ctx;
  const items=[{id:'all',name:course.label+' · Tüm kelimeler',words:course.words}];
  if (ctx.view==='words') items.unshift({id:'selection',name:'Ekrandaki liste',words:currentPool()});
  const saved=stats.saved.map(id=>course.byId.get(id)).filter(Boolean);
  if (saved.length) items.push({id:'saved',name:'Kaydedilenler',words:saved});
  const due=queue(course,stats).due;
  if (due.length) items.push({id:'due',name:'Tekrar zamanı',words:due});
  for (const topic of course.topics) items.push({id:topic.id,name:topic.title,words:topic.words,topic});
  return items;
}
function choose(mode) {
  if (!Object.hasOwn(modes,mode)) return;
  setup={mode,items:scopes(),set:ctx.view==='set'?ctx.setIndex:-1,
    scope:ctx.view==='words'?'selection':ctx.view==='set'||ctx.view==='topic'?ctx.topic.id:'all',
    shuffle:ctx.view!=='set' && ctx.view!=='topic',reverse:false,limit:ctx.view==='set'?'all':'10'};
  configure();
}
function selection() {
  const scope=setup.items.find(o=>o.id===setup.scope);
  const words=setup.set<0?scope.words:scope.topic.sets[setup.set];
  const name=scope.name+(setup.set<0?'':' · Set '+(setup.set+1));
  return {scope,name,words};
}
function configure() {
  const {mode,items,set,reverse,shuffle}=setup;
  const {scope,words}=selection();
  const match=mode==='match';
  const multichoice=mode==='test'||mode==='race';
  const limits=(mode==='cards'?[5,10,20,40]:[5,10,20]).filter(n=>n<words.length).map(String);
  if (words.length <= (multichoice?20:40)) limits.push('all');
  if (!limits.includes(setup.limit)) setup.limit=limits.at(-1);
  const pairCount=Math.min(6,words.length);
  const info={
    cards:'Kartı çevir ve ne kadar iyi hatırladığını seç. Sonraki tekrarını bu puan belirler.',
    test:'Çoktan seçmeli ve doğru–yanlış sorularını yanıtla. Tur sonunda hatalarını tekrar çalışabilirsin.',
    match:`${pairCount} Almanca ve Türkçe çifti en kısa sürede bul. Kartlara istediğin sırayla dokun.`,
    race:'Düşen kelimenin karşılığını süre dolmadan bul. Her doğru cevapla hız artar. Üç canın var.'
  };
  showDialog(dialogShell(modes[mode][0],`<p class="dialog-desc">${info[mode]}</p>
    <label class="form-field">Kelime grubu<select id="scope">${items.map(o=>
      `<option value="${esc(o.id)}" ${o===scope?'selected':''}>${esc(o.name)} (${number(o.words.length)})</option>`).join('')}</select></label>
    ${scope.topic?`<label class="form-field">Set<select id="set"><option value="-1">Tüm setler</option>
    ${scope.topic.sets.map((list,i)=>`<option value="${i}" ${i===set?'selected':''}>Set ${i+1} · ${list.length} kelime</option>`).join('')}</select></label>`:''}
    ${match?'':`<fieldset><legend>Kelime sayısı</legend><div class="segmented">
      ${limits.map(n=>`<button data-a="limit" data-id="${n}" aria-pressed="${setup.limit===n}">${n==='all'?'Tümü ('+words.length+')':n}</button>`).join('')}
    </div></fieldset>
    <fieldset><legend>Yön</legend><div class="segmented">
      ${['Almanca → Türkçe','Türkçe → Almanca'].map((d,i)=>`<button data-a="reverse" data-id="${i}" aria-pressed="${Boolean(i)===reverse}">${d}</button>`).join('')}
    </div></fieldset>`}
    ${mode==='cards'?`<label class="check-row"><input type="checkbox" id="shuffle" ${shuffle?'checked':''}> Kartları karıştır</label>`:''}
    ${match && words.length<2?'<p class="warn">Eşleştirme için en az iki kelime seç.</p>':''}
    <button class="primary wide" data-a="start" ${!words.length||match&&words.length<2?'disabled':''}>Başla ${icon('right',18)}</button>`));
}
function launch(options) {
  closeDialog();
  savedTop=window.scrollY;
  window.scrollTo(0,0);
  practice=new Practice({
    host:app, course:ctx.course, stats:ctx.stats, save, shuffle:false, reverse:false, ...options,
    exit:()=>{
      practice=null;
      render();
      window.scrollTo(0,savedTop);
    }
  });
}
function start() {
  if (!setup) return;
  const {mode,set,reverse,shuffle,limit}=setup;
  const {words,name,scope}=selection();
  if (!words.length || (mode==='match' && words.length<2)) return;
  const count=mode==='match'||limit==='all'?words.length:Number(limit);
  const source=mode==='match'?words:buildDeck(words,null,shuffle||mode!=='cards').slice(0,count);
  const choices=words.length<5?ctx.course.words:words;
  launch({name,scope:scope.id+'/'+set,originalMode:mode,source,choices,reverse});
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
    case 'all-topics':
      ctx.allTopics=!ctx.allTopics;
      document.querySelector('#topics').innerHTML=topicList(ctx,ctx.allTopics);
      document.querySelector('[data-a="all-topics"]').focus({preventScroll:true});
      break;
    case 'goal':
      showDialog(dialogShell('Günlük hedef',`<p class="dialog-desc">Her gün kaç farklı kelime çalışmak istersin?</p>
        <div class="goal-options">${[5,10,15,20,30,40].map(n=>`<button data-a="set-goal" data-id="${n}" aria-pressed="${n===stats.goal}">${n} kelime</button>`).join('')}</div>`));break;
    case 'set-goal':stats.goal=Number(id);save();closeDialog();render();break;
    case 'daily': {
      const {daily}=queue(course,stats);
      if (daily.length) launch({originalMode:'cards',source:daily,name:course.label+' · Akıllı tekrar',scope:'daily'});
      else render();
      break;
    }
    case 'setup':choose(id);break;
    case 'practice-list':choose('cards');break;
    case 'limit':setup.limit=id;configure();break;
    case 'reverse':setup.reverse=!!Number(id);configure();break;
    case 'start':start();break;
    case 'filter':ctx.filter=id;updateFilter();break;
    case 'clear':ctx.filter='all';ctx.category='';ctx.query='';updateFilter();break;
    case 'more':ctx.visible+=40;refreshWords();break;
    case 'word':showDialog(detail(ctx,course.byId.get(id)));break;
    case 'reload':location.reload();break;
  }
}
function change({target}) {
  switch (target.id) {
    case 'category':ctx.category=target.value;updateFilter();break;
    case 'scope':setup.scope=target.value;setup.set=-1;configure();break;
    case 'set':setup.set=Number(target.value);configure();break;
    case 'shuffle':setup.shuffle=target.checked;break;
  }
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

document.addEventListener('click',click);
document.addEventListener('change',change);
document.addEventListener('keydown',keydown);
document.addEventListener('input',e=>{
  if (e.target.id==='search') {ctx.query=e.target.value;ctx.visible=40;refreshWords();}
});
modal.addEventListener('click',e=>{
  if (e.target!==modal) return;
  const r=modal.getBoundingClientRect();
  if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closeDialog();
});
modal.addEventListener('cancel',()=>{setup=null;});
try {
  const res=await fetch('./data.json');
  if (!res.ok) throw Error('Kelime dosyası alınamadı');
  const data=await res.json();
  for (const id of Object.keys(labels)) courses.set(id,buildCourse(id,data));
  route();
  window.addEventListener('hashchange',route);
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
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>notify('Çevrimdışı kullanım açılamadı.'));
  }
} catch (error) {
  console.error(error);
  app.innerHTML=`<div class="loading">Kelimeler yüklenemedi. Bağlantını kontrol et.<button class="primary" data-a="reload">Yeniden dene</button></div>`;
}
