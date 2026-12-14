import {labels, buildCourse, readStats} from './model.mjs';
import {openStore,writer} from './store.mjs';
import {begin} from './learning.mjs';
import {Daily,Drill,drills} from './session.mjs';
import {personal} from './personal.mjs';
import {exercises} from './vocab.mjs';
import {icon} from './icons.mjs';
import {
  modes, shell, home, emptyLevel, topicList, topicPage, setPage, library,
  results, filters, filtered, detail, saveButton, progressPage, dialogShell
} from './ui.mjs';
import {Practice} from './practice.mjs';
import {Classic, savedMatch} from './classic.mjs';
import {plan,round,readPreferences} from './modes.mjs';

const app = document.querySelector('#app');
const modal = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const courses = new Map(), cache = new Map();
const ctx = {};
const overlays=new Map(),writers=new Map();
let data,store,locking=false;
let practice, launchTap, notifyTimer, savedTop = 0;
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
const save = () => writers.get(ctx.course.id)().catch(e=>notify(e.message));
const system=matchMedia('(prefers-color-scheme: dark)');
function theme(style) {
  put('schatz:preview:theme',style);
  document.documentElement.dataset.theme=style==='system'?(system.matches?'dark':'light'):style;
  if(!practice) render();
}
system.addEventListener?.('change',()=>{if(get('schatz:preview:theme')==='system') theme('system');});

async function update(next,changes,message) {
  const {id}=ctx.course;
  const merged=new Map(overlays.get(id).map(w=>[w.id,w]));
  for(const row of changes) {
    const {term,definition,query,...raw}=row;
    merged.set(row.id,raw);
  }
  const words=[...merged.values()];
  const course=changes.length?buildCourse(id,data,undefined,words):ctx.course;
  if(changes.length) {
    const ids=new Set(changes.map(w=>w.id));
    if(next.session?.items.some(i=>ids.has(i.id))) next.session=null;
    if(next.undo?.session.items.some(i=>ids.has(i.id))) delete next.undo;
    if(next.classicMatch?.ids.some(i=>ids.has(i))) delete next.classicMatch;
  }
  await writers.get(id)(next,changes.length?words:undefined);
  courses.set(id,course);
  overlays.set(id,words);
  if(ctx.course.id!==id) return;
  ctx.course=course;
  closeDialog();
  if(ctx.view==='topic'||ctx.view==='set') {
    ctx.topic=course.byTopic.get(ctx.topic.id);
    if (!ctx.topic || (ctx.view==='set'&&!ctx.topic.sets[ctx.setIndex])) {
      location.hash='#words/'+id;
      return;
    }
  }
  if(!course.byTopic.has(ctx.category)) ctx.category='';
  render();
  notify(message);
}
const manage=personal({ctx,modal,showDialog,closeDialog,update,theme,get});

function closeDialog() {
  if (modal.open) modal.close();
  modal.innerHTML='';
}
function hideNotice() {
  clearTimeout(notifyTimer);
  toast.classList.remove('visible');
  toast.textContent='';
}
function showDialog(content) {
  hideNotice();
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
const prefKey='schatz:preview:course:modes:v1';
const prefs=readPreferences(get(prefKey));
function setPreference(mode,field,value) {
  prefs[mode][field]=value;
  put(prefKey,JSON.stringify(prefs));
}
function plans() {
  const list=ctx.view==='words'?currentPool():null;
  return Object.fromEntries(Object.keys(modes).map(id=>[id,plan(ctx,id,prefs,list)]));
}
function render() {
  ctx.plans=plans();
  scheduleRefresh();
  ctx.resume=savedMatch(ctx.course,ctx.stats);
  const pages={missing:()=>`<p>Bu içerik bulunamadı.</p><a class="link" href="#study/${ctx.course.id}">Çalışmaya dön</a>`,study:home,topic:topicPage,set:setPage,words:library,progress:progressPage};
  const content=ctx.course.words.length || (ctx.view==='words' && ctx.course.all.length)?pages[ctx.view](ctx):emptyLevel(ctx.view,ctx.course);
  app.innerHTML=shell(ctx,(store?'':'<p role="alert" class="warn">Cihazda kayıt açılamadı. Değişiklikler kaydedilemez.</p>')+content+
    (!ctx.course.words.length && ctx.course.all.length && ctx.view==='study'?`<a class="link" href="#words/${ctx.course.id}/archived">Arşivdekileri gör</a>`:''));
  document.title=`${ctx.course.label} · Schatz`;
  document.querySelector('meta[name="theme-color"]').content=
    document.documentElement.dataset.theme==='dark'?'#121524':'#f8f9fd';
}
function route() {
  hideNotice();
  practice?.stop();
  practice=null;
  closeDialog();
  const [page,level,param,position]=location.hash.slice(1).split('/');
  let view=['study','progress','topic','set','words'].includes(page)?page:page==='saved'?'words':'study';
  const storedLevel=get('schatz:preview:course');
  let id=courses.has(level)?level:courses.has(storedLevel)?storedLevel:'testdaf';
  // Existing shared TestDaF set links use #set/source/category/number.
  if ((!courses.has(level) && view==='set') || page==='path' || page==='category') id='testdaf';
  const course=courses.get(id);
  const stats=cache.get(id);
  const topic=course.byTopic.get(param);
  const setIndex=Number(position)-1;
  if (page==='path' && topic) view='topic';
  if (page==='category') view='words';
  if ((view==='set' && !topic?.sets[setIndex]) || (view==='topic' && !topic)) view='missing';
  const filter=page==='saved'?'saved':Object.hasOwn(filters,param)?param:'all';
  const category=page==='category'?level:position;
  const allTopics=ctx.allTopics && ctx.course?.id===id;
  Object.assign(ctx,{view,course,stats,allTopics,topic,setIndex,filter,visible:40,query:'',filterOpen:false,collection:'',levelTag:'',groupTag:'',
    category:course.byTopic.has(category)?category:''});
  put('schatz:preview:course',id);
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
function choose(mode,event) {
  if (practice || !Object.hasOwn(modes,mode)) return;
  const selected=plan(ctx,mode,prefs,currentPool());
  if (selected.reason) return notify(selected.reason);
  const options=round(selected);
  launchTap={timeStamp:event.timeStamp,clientX:event.clientX,clientY:event.clientY};
  launch({...options,onDirection:value=>setPreference(mode,'reverse',value)});
}

let returning=false;
function restorePage() {
  practice?.stop();
  practice=null;
  returning=false;
  render();
  window.scrollTo(0,savedTop);
}
window.addEventListener('popstate',()=>{
  if (practice?.scope && !history.state?.schatzRound) restorePage();
});
function launch(options) {
  if(practice) return;
  hideNotice();
  savedTop=window.scrollY;
  closeDialog();
  if(options.scope) {
    history.scrollRestoration='manual';
    if(!history.state?.schatzRound) history.pushState({schatzRound:true},'');
  }
  window.scrollTo(0,0);
  const Session=options.Session || (options.classic?Classic:Practice);
  practice=new Session({
    host:app, course:ctx.course, stats:ctx.stats, save, commit:writers.get(ctx.course.id), shuffle:false, reverse:false, ...options,
    exit:()=>{
      if(options.scope && history.state?.schatzRound) {
        returning=true;
        history.back();
      } else restorePage();
    }
  });
}
async function daily() {
  if(locking) return;
  const {course,stats}=ctx;
  const next=begin(course,stats);
  if(!next) return render();
  locking=true;
  try {
    await writers.get(course.id)(next);
    if(ctx.course===course && !practice) launch({Session:Daily});
  } catch(e) {notify(e.message);}
  finally {locking=false;}
}

function exerciseMenu() {
  const pool=currentPool(), hasMeaning=pool.some(w=>w.tr);
  const available=ctx.view==='words'?plans():null;
  const errors=(ctx.stats.corrections||[]).map(id=>ctx.course.byId.get(id)).filter(w=>w?.tr);
  showDialog(dialogShell('Serbest alıştırma',`
    <p class="dialog-desc">${pool.length} kelime · Tekrar tarihlerin değişmez.</p>
    ${errors.length?`<button class="link" data-a="corrections">Hatalarımı çalış (${errors.length})</button>`:''}
    ${ctx.view==='words' && hasMeaning?`<div class="goal-options">${Object.entries(modes).map(([id,[name]])=>
      `<button data-a="setup" data-id="${id}" ${available[id].reason?'disabled':''}>${name}<small>${available[id].reason}</small></button>`).join('')}</div>`:''}
    <div class="goal-options">${Object.entries(drills).map(([id,name])=>{
      const count=exercises(pool,id).length;
      return `<button data-a="drill" data-id="${id}" ${count?'':'disabled'}>${name}<small>${count?count+' uygun':'Bilgi eksik'}</small></button>`;
    }).join('')}</div>
    <p class="dialog-desc">Yazma için anlam, boşluk doldurma için hedefi bir kez geçen örnek cümle gerekir. Artikel ve çoğul yalnızca kayıtlıysa sorulur.</p>
    <button class="link" data-a="manage">Kelimeleri düzenle</button>`));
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
  if (returning) return;
  if (launchTap && event.detail && event.timeStamp-launchTap.timeStamp<350 &&
      Math.hypot(event.clientX-launchTap.clientX,event.clientY-launchTap.clientY)<32) return;
  if (!el || el.disabled || locking || practice?.busy) return;
  const {a,id}=el.dataset;
  if (a==='save') return bookmark(id);
  if (practice) return practice.act(a,id);
  const {course,stats}=ctx;
  switch (a) {
    case 'theme': {
      const style=document.documentElement.dataset.theme==='dark'?'light':'dark';
      theme(style);break;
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
    case 'progress':location.hash='#progress/'+course.id;break;
    case 'daily':return daily();
    case 'manage':
      closeDialog();
      if(ctx.view==='words') render();
      else location.hash='#words/'+course.id;
      break;
    case 'exercises':return exerciseMenu();
    case 'corrections':return launch({originalMode:'cards',name:'Hatalarım',source:stats.corrections.map(k=>course.byId.get(k)).filter(w=>w?.tr)});
    case 'drill':return launch({Session:Drill,source:currentPool(),kind:id});
    case 'setup':choose(id,event);break;
    case 'resume': {
      const resume=savedMatch(course,stats);
      if (resume) launch({classic:true,originalMode:'match',name:resume.name,scope:resume.scope,
        source:resume.ids.map(id=>course.byId.get(id)),resume});
      break;
    }
    case 'practice-list':choose('cards',event);break;
    case 'toggle-filters':
      ctx.filterOpen=!ctx.filterOpen;
      document.getElementById('filter-panel').hidden=!ctx.filterOpen;
      el.setAttribute('aria-expanded',String(ctx.filterOpen));
      break;
    case 'filter':ctx.filterOpen=false;ctx.filter=id;updateFilter();break;
    case 'clear':ctx.filterOpen=false;ctx.levelTag=ctx.groupTag=ctx.collection='';ctx.filter='all';ctx.category='';ctx.query='';updateFilter();break;
    case 'more':ctx.visible+=40;refreshWords();break;
    case 'word':showDialog(detail(ctx,course.all.find(w=>w.id===id)));break;
    case 'reload':location.reload();break;
    default:return manage(a,id);
  }
}
function change({target}) {
  if(target.id==='mode-setting') return manage('settings',target.value);
  if(target.dataset.pref) {
    const mode=document.getElementById('mode-setting').value;
    const field=target.dataset.pref;
    const value=field==='limit'?(target.value==='all'?'all':Number(target.value)):target.value==='true';
    setPreference(mode,field,value);
    render();
    return manage('settings',mode);
  }
  if(target.closest('#general-settings')) {
    const byId=id=>document.getElementById(id);
    const goal=byId('goal-setting').valueAsNumber,limit=byId('new-setting').valueAsNumber;
    if(!Number.isInteger(goal)||goal<1||goal>40||!Number.isInteger(limit)||limit<0||limit>40) {
      byId('warning').textContent='Hedef 1–40, yeni kelime sınırı 0–40 arasında olmalı.';
      return;
    }
    byId('warning').textContent='';
    const direction=byId('direction').value;
    if(direction!==ctx.stats.direction||limit!==ctx.stats.limit) ctx.stats.session=null;
    Object.assign(ctx.stats,{goal,limit,direction,vibrate:byId('haptic')?.checked??ctx.stats.vibrate});
    save();
    theme(byId('style').value);
    return;
  }
  switch (target.id) {
    case 'levelTag':case 'groupTag':case 'collection':ctx[target.id]=target.value;updateFilter();break;
    case 'category':ctx.category=target.value;updateFilter();break;
  }
}
function keydown(e) {
  if (!practice || modal.open || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
  if (locking || practice.busy) return;
  if (e.key==='Escape') {practice.act('exit');return;}
  if (practice.done || practice.paused) return;
  if (practice.mode==='drill') {
    if (e.key==='Enter' && e.target.id==='typed') practice.act('check');
    return;
  }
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

try {
  const res=await fetch('./data.json');
  if (!res.ok) throw Error('Kelime dosyası alınamadı');
  data=await res.json();
  try {store=await openStore();} catch {store=null;}
  for (const id of Object.keys(labels)) {
    const saved=store?await store.load(id):{};
    const words=saved.words||[];
    const course=buildCourse(id,data,undefined,words);
    const stats=saved.stats||readStats(course,get);
    if(!saved.stats && store) {
      // Historic games and planned ratings shared one counter in v2.
      // Keep those totals separately instead of treating them as planned recall.
      stats.legacyHistory=stats.history;
      stats.history={};
      try {stats.revision=await store.commit(id,0,stats,words);}
      catch(e) {
        const synced=await store.load(id);
        if(!synced.stats) throw e;
        Object.assign(stats,synced.stats);
        words.splice(0,words.length,...synced.words);
      }
    }
    writers.set(id,writer(store,id,stats));
    overlays.set(id,words);
    courses.set(id,words.length?buildCourse(id,data,undefined,words):course);
    cache.set(id,stats);
  }
  route();
  window.addEventListener('hashchange',route);
  function refreshDue() {
    if (document.hidden || modal.open || Date.now()<nextRefresh) return;
    if (practice) {
      if(practice instanceof Daily && practice.done) practice.render();
      scheduleRefresh();
      return;
    }
    if (ctx.view==='words' && ctx.filter==='due') {scheduleRefresh();refreshWords();}
    else if (['study','progress'].includes(ctx.view) && !locking) render();
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && practice?.timed && !practice.paused) practice.pause();
    if(!document.hidden) nextRefresh=0;
    refreshDue();
  });
  setInterval(refreshDue,10000);
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>notify('Çevrimdışı kullanım açılamadı.'));
  }
} catch (error) {
  app.innerHTML=`<div class="loading">Kelimeler yüklenemedi. Bağlantını kontrol et.<button class="primary" data-a="reload">Yeniden dene</button></div>`;
}
