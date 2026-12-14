import {createEmptyCard} from './vendor/ts-fsrs.mjs';
import {engine,State,Rating,day,queue,isDue,keyFor,wasSeen,lemma,sides} from './model.mjs';
import {uid} from './vocab.mjs';

const serialize=value=>JSON.parse(JSON.stringify(value));
export function resume(course,stats,now=new Date()) {
  const s=stats.session;
  if(!s?.items.length) return;
  const valid=s.items.filter(item=>{
    const w=course.byId.get(item.id), card=stats.cards[item.key];
    return w && keyFor(w,item.skill)===item.key && sides(w,item.skill).every(Boolean) &&
      (stats.versions[item.key]||0)===item.version && (!card||isDue(card,now));
  });
  if (!valid.length) return;
  return {...s,items:valid};
}
export function begin(course,stats,now=new Date()) {
  const previous=resume(course,stats,now);
  const {daily}=queue(course,stats,now);
  const items=previous?.items||daily;
  if (!items.length) return;
  return {...stats,session:previous||{items,completed:0,presentation:uid(),date:day(now)}};
}

export function assess(course,stats,presentation,grade,now=new Date()) {
  const session=stats.session, item=session?.items[0];
  if (!item || presentation!==session.presentation || ![1,2,3,4].includes(grade)) throw Error('Kart değişti.');
  const {key,id,skill,version}=item;
  const word=course.byId.get(id);
  const before=stats.cards[key];
  if (!word || keyFor(word,skill)!==key || (stats.versions[key]||0)!==version ||
      (before && !isDue(before,now))) throw Error('Kartın sırası değişti. Çıkıp yeniden başla.');
  const {card,log}=engine.next(before||createEmptyCard(now),now,grade);
  const date=day(now), name=lemma(word);
  const success=grade!==Rating.Again;
  const next=structuredClone(stats);
  const h=next.history[date]??={total:0,correct:0,unique:0};
  h.total++;
  if (success) h.correct++;
  h.lemmas??=[]; h.introduced??=[];h.recall??={};
  if(!h.lemmas.includes(name)) {h.lemmas.push(name);h.unique++;}
  if(!wasSeen(word,stats) && !h.introduced.includes(name)) h.introduced.push(name);
  if(before?.state===State.Review && !h.recall[key]) {
    h.recall[key]={skill,success};
    if (success && day(new Date(before.last_review))!==date) next.learned[keyFor(word,'de')]=true;
  }
  next.cards[key]=serialize(card);
  next.versions[key]=version+1;
  next.lastLemma=name;
  const items=session.items.slice(1);
  next.session=items.length?{...session,items,presentation:uid(),completed:session.completed+1}:null;
  next.undo={session,before,date,key,learned:stats.learned,history:stats.history[date],lastLemma:stats.lastLemma};
  const event={id:presentation,level:course.id,word:id,key,skill,version,at:now.toISOString(),
    date,offset:now.getTimezoneOffset(),engine:'ts-fsrs@5.4.2',settings:'1/0.9/no-fuzz',
    grade,card:next.cards[key],log:serialize(log)};
  return {next,event};
}

export function undo(course,stats,now=new Date()) {
  const u=stats.undo;
  if (!u) throw Error('Geri alınacak değerlendirme yok.');
  const next=structuredClone(stats);
  const {key,date,before,session,history}=u;
  if(before) next.cards[key]=before;
  else delete next.cards[key];
  if(history) next.history[date]=history;
  else delete next.history[date];
  next.versions[key]++;
  next.session=structuredClone(session);
  next.session.items[0].version=next.versions[key];
  next.session.presentation=uid();
  next.lastLemma=u.lastLemma;
  next.learned=u.learned;
  delete next.undo;
  return {next,event:{id:uid(),level:course.id,undo:session.presentation,at:now.toISOString(),date:day(now)}};
}
