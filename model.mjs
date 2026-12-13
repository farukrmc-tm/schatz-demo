import {fsrs, createEmptyCard, Rating, State} from './vendor/ts-fsrs.mjs';
import {lists} from './levels.mjs';

export {Rating, State};
export const labels = {a1:'A1', a2:'A2', b1:'B1', b2:'B2', testdaf:'TestDaF'};
export const grades = ['Tekrar', 'Zor', 'İyi', 'Kolay'];
export const number = n => n.toLocaleString('tr-TR');
export const percent = (n, d) => d ? Math.round(n / d * 100) : 0;
export const searchKey = s => s.toLocaleLowerCase('tr').normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/\s+/g,' ').trim();

export function buildCourse(id, testdaf, groups = lists[id]) {
  const isExam = id === 'testdaf';
  const raw = isExam ? testdaf.words : groups.flatMap(group =>
    group.words.map(w => ({...w, category:group.id})));
  const words = raw.map(w => ({
    ...w, term:w.de.replace(/\*/g, ''), definition:w.tr,
    query:searchKey([w.de.replace(/\*/g, ''), w.tr, w.topic || ''].join(' '))
  }));
  const byId = new Map(words.map(w => [w.id, w]));
  if (byId.size !== words.length) throw Error('Yinelenen kelime kimliği');
  const topics = (isExam ? testdaf.categories : groups).map((group, index) => {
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
  return {id, label:labels[id], words, byId, topics, byTopic:new Map(topics.map(t => [t.id,t]))};
}

export const initialStats = () => ({cards:{}, saved:[], history:{}, best:{}, goal:10});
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

const engine = fsrs({request_retention:.9, enable_fuzz:false});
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

export function queue(course, stats, now = new Date()) {
  const due = [], fresh = [], upcoming = [];
  for (const w of course.words) {
    const c = stats.cards[w.id];
    if (!c) fresh.push(w);
    else if (isDue(c, now)) due.push(w);
    else upcoming.push(w);
  }
  const byTime = (a,b) => Date.parse(stats.cards[a.id].due) - Date.parse(stats.cards[b.id].due);
  due.sort(byTime);
  upcoming.sort(byTime);
  const today = stats.history[day(now)]?.unique || 0;
  const size = Math.max(0, stats.goal - today);
  const limit = Math.max(size, Math.min(due.length, stats.goal)) || stats.goal;
  return {due, fresh, upcoming, today, daily:[...due, ...fresh].slice(0,limit)};
}

export function filterWords(words, stats, filter, topicId, query, now = new Date()) {
  const q = searchKey(query);
  const saved = new Set(stats.saved);
  return words.filter(w => {
    if (topicId && w.category !== topicId) return false;
    if (q && !w.query.includes(q)) return false;
    if (filter === 'saved') return saved.has(w.id);
    if (filter === 'due') return isDue(stats.cards[w.id], now);
    if (filter === 'new') return !stats.cards[w.id];
    if (filter === 'seen') return !!stats.cards[w.id];
    return true;
  });
}
