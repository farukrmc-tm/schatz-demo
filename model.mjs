import {fsrs, createEmptyCard, Rating, State} from './vendor/ts-fsrs.mjs';
import {noun} from './vocab.mjs';
import {lists} from './levels.mjs';

export {Rating, State};
export const labels = {a1:'A1', a2:'A2', b1:'B1', b2:'B2', testdaf:'TestDaF'};
export const grades = ['Tekrar', 'Zor', 'İyi', 'Kolay'];
export const number = n => n.toLocaleString('tr-TR');
export const percent = (n, d) => d ? Math.round(n / d * 100) : 0;
export const searchKey = s => s.toLocaleLowerCase('tr').normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/\s+/g,' ').trim();

export function buildCourse(id, testdaf, groups = lists[id], changes=[]) {
  const isExam = id === 'testdaf';
  const raw = isExam ? testdaf.words : groups.flatMap(group =>
    group.words.map(w => ({...w, category:group.id})));
  const overrides=new Map(changes.map(w=>[w.id,w]));
  const builtins=new Set(raw.map(w=>w.id));
  const own=changes.filter(w=>!builtins.has(w.id));
  const groupsByTitle=new Map();
  const categories=[...(isExam ? testdaf.categories : groups)];
  for(const w of own) {
    const title=w.group||'Kelimelerim';
    if(!groupsByTitle.has(title)) {
      const category={id:'own-'+w.id,title,icon:'book'};
      groupsByTitle.set(title,category.id);
      categories.push(category);
    }
  }
  const all=[...raw,...own].map(w=>{
    const row={...w,...overrides.get(w.id)};
    const category=builtins.has(w.id)?w.category:groupsByTitle.get(row.group||'Kelimelerim');
    const term=builtins.has(w.id)?row.de.replace(/\*/g,''):row.de;
    const tr=row.tr||'';
    const german=term.toLocaleLowerCase('de');
    const alt=german.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue');
    return {...row,category,term,tr,definition:tr,
      query:searchKey([german,alt,tr.toLocaleLowerCase('tr'),row.topic,row.group,row.level].join(' '))};
  });
  const words=all.filter(w=>!w.archived);
  const byId = new Map(words.map(w => [w.id, w]));
  if (byId.size !== words.length) throw Error('Yinelenen kelime kimliği');
  const topics = categories.map((group, index) => {
    const items = words.filter(w => w.category === group.id);
    const sets = [];
    // Keep each topic together, with its remainder in the last set.
    for (let i = 0; i < items.length;) {
      const end = items.length - i < 20 ? items.length : i + 10;
      sets.push(items.slice(i, end));
      i = end;
    }
    return {...group, index, words:items, sets};
  }).filter(t => t.words.length);
  if (topics.reduce((n,t) => n+t.words.length,0) !== words.length) throw Error('Eksik konu');
  return {id, label:labels[id], words, all, byId, topics, byTopic:new Map(topics.map(t => [t.id,t]))};
}

export const initialStats = () => ({cards:{}, saved:[], history:{}, best:{}, goal:10, limit:10, direction:'de', collections:[], versions:{}, practice:{}, learned:{}});
export const storageKey = id => 'schatz:v2:' + id;
export function readStats(course, read) {
  const blank = initialStats();
  try {
    const obj = JSON.parse(read(storageKey(course.id)));
    if (!obj) return blank;
    const stats = {...blank, ...obj};
    if (!Number.isInteger(stats.goal) || stats.goal<1 || stats.goal>40) stats.goal=blank.goal;
    for (const key of ['history','best','cards']) {
      if (!stats[key] || typeof stats[key]!=='object' || Array.isArray(stats[key])) stats[key]={};
    }
    if (!Array.isArray(stats.saved)) stats.saved=[];
    stats.saved = [...new Set(stats.saved.filter(id => course.byId.has(id)))];
    stats.cards = Object.fromEntries(Object.entries(stats.cards).filter(([id,c]) =>
      course.byId.has(id) && c && Number.isFinite(Date.parse(c.due)) &&
      Number.isFinite(Date.parse(c.last_review)) && Number.isFinite(c.stability) &&
      Number.isFinite(c.difficulty) && [1,2,3].includes(c.state)));
    return stats;
  } catch { return blank; }
}

export function day(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
export function shift(now, days) {
  return new Date(now.getFullYear(),now.getMonth(),now.getDate()+days,12);
}
export function streak(stats, now = new Date()) {
  let count = 0, offset = stats.history[day(now)]?.total ? 0 : -1;
  while (stats.history[day(shift(now, offset--))]?.total) count++;
  return count;
}

export const engine = fsrs({request_retention:.9, enable_fuzz:false});
export const isDue = (card, now = new Date()) => !!card && new Date(card.due) <= now;

export function preview(stats, id, now = new Date()) {
  const candidates = engine.repeat(stats.cards[id] || createEmptyCard(now), now);
  return grades.map((label, i) => {
    const delta = candidates[i+1].card.due - now;
    const minutes = Math.max(1, Math.round(delta / 60000));
    const wait = minutes < 60 ? minutes+' dk' : minutes < 1440 ? Math.round(minutes/60)+' sa' :
      Math.round(minutes/1440)+' gün';
    return {grade:i+1, label, wait};
  });
}

export function record(stats, id, grade, mode, now = new Date()) {
  if (!Number.isInteger(grade) || grade < 1 || grade > 4) throw Error('Geçersiz puan');
  const previous = stats.cards[id];
  const today = day(now);
  const h = stats.history[today] ??= {total:0, correct:0, unique:0};
  // A correct game guess on a card reviewed early should not push its due date forward.
  const reschedule = !previous || mode === 'cards' || isDue(previous, now) || grade === Rating.Again;
  if (reschedule) {
    const {card} = engine.next(previous || createEmptyCard(now), now, grade);
    stats.cards[id] = {...card,due:card.due.toISOString(),last_review:card.last_review.toISOString()};
  }
  if (previous?.lastSeen !== today) h.unique++;
  stats.cards[id].lastSeen = today;
  h.total++;
  if (grade !== Rating.Again) h.correct++;
  return stats.cards[id];
}

export const skillLabels={de:'Anlam',tr:'Almanca',article:'Artikel',plural:'Çoğul'};
export const keyFor=(w,skill)=>w.sense||skill!=='de' ? [w.id,w.sense||0,skill].join(':') : w.id;
export const wasSeen=(w,stats)=>Object.keys(skillLabels).some(s=>stats.cards[keyFor(w,s)]);
export const lemma=w=>(noun(w).stem||w.term).normalize('NFC').trim().replace(/\s+/g,' ');
export function sides(w,skill) {
  const {stem,article,plural}=noun(w);
  if (skill==='article'||skill==='plural') return [stem,skill==='article'?article:plural];
  const german=w.article&&!w.term.startsWith(w.article+' ')?w.article+' '+w.term:w.term;
  return skill==='tr'?[w.tr,german]:[german,w.tr];
}

export function queue(course,stats,now=new Date()) {
  const due=[],fresh=[],upcoming=[];
  const direction=stats.direction||'de';
  const h=stats.history[day(now)];
  const today=h?.unique||0;
  const seen=new Set(h?.introduced||[]);
  const remaining=Math.max(0,(stats.limit??10)-seen.size);
  for(const w of course.words) {
    for(const skill of Object.keys(skillLabels)) {
      const key=keyFor(w,skill), card=stats.cards[key];
      if(!card && skill!==direction) continue;
      if(!sides(w,skill).every(Boolean)) continue;
      const item={id:w.id,key,skill,version:stats.versions?.[key]||0};
      if (card) (isDue(card,now)?due:upcoming).push(item);
      else fresh.push(item);
    }
  }
  const byTime=(a,b)=>Date.parse(stats.cards[a.key].due)-Date.parse(stats.cards[b.key].due);
  due.sort(byTime);
  upcoming.sort(byTime);
  const daily=[], planned=new Set();
  const add=item=>{
    const name=lemma(course.byId.get(item.id));
    if(planned.has(name)) return;
    planned.add(name);
    daily.push(item);
  };
  due.forEach(add);
  const cap=Math.max(daily.length,today>=stats.goal?stats.goal:stats.goal-today);
  for(const item of fresh) {
    if(daily.length>=cap) break;
    const word=course.byId.get(item.id);
    if(planned.has(lemma(word))) continue;
    if(!wasSeen(word,stats) && !seen.has(lemma(word))) {
      if (seen.size>=(stats.limit??10)) continue;
      seen.add(lemma(word));
    }
    add(item);
  }
  const last=stats.lastLemma;
  if(daily.length>1 && lemma(course.byId.get(daily[0].id))===last && (due.length===0 || stats.cards[daily[1].key]))
    daily.splice(1,0,daily.shift());
  return {due,fresh,upcoming,today,daily,remaining};
}

export function recordPractice(stats,id,grade,mode,now=new Date()) {
  const h=stats.practice[day(now)]??={};
  const counts=h[mode]??={total:0,correct:0};
  counts.total++;
  if(grade!==Rating.Again) counts.correct++;
  const errors=new Set(stats.corrections||[]);
  if(grade===Rating.Again) errors.add(id);
  else errors.delete(id);
  stats.corrections=[...errors];
}

export function filterWords(words, stats, filter, topicId, query, now = new Date()) {
  const q = searchKey(query);
  const saved = new Set(stats.saved);
  return words.filter(w => {
    if (topicId && w.category !== topicId) return false;
    if (q && !w.query.includes(q)) return false;
    if (filter === 'saved') return saved.has(w.id);
    if (filter === 'due') return Object.keys(skillLabels).some(s=>isDue(stats.cards[keyFor(w,s)],now));
    if (filter === 'missing') return !w.tr;
    if (filter === 'new') return !wasSeen(w,stats);
    if (filter === 'seen') return wasSeen(w,stats);
    return true;
  });
}
