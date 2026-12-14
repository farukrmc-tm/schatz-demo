import {shuffle} from './vendor/studydeck.mjs';
import {canPair,formats} from './classic.mjs';

export const lengths=[5,10,20,40,'all'];
export function readPreferences(raw) {
  let values;
  try {values=JSON.parse(raw);} catch {}
  return Object.fromEntries(['cards','match','test','race'].map(mode=>{
    const v=values?.[mode];
    return [mode,{
      classic:mode!=='race' && v?.classic!==false,
      shuffle:mode==='cards' && v?.shuffle===true,
      reverse:mode!=='match' && v?.reverse===true,
      limit:lengths.includes(v?.limit)?v.limit:null
    }];
  }));
}

const key=s=>s.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
function sufficient(words,reverse,n) {
  const answers=new Set(),valid=new Map();
  for (const word of words) {
    const front=key(reverse?word.tr:word.term),back=key(reverse?word.term:word.tr);
    answers.add(back);
    if (!valid.has(front)) valid.set(front,new Set());
    valid.get(front).add(back);
  }
  return words.length>0 && [...valid.values()].every(group=>answers.size-group.size>=n-1);
}

// A saved preference never supplies a course, topic, list or set.
export function plan(ctx,mode,prefs,list) {
  const {course,view,setIndex}=ctx;
  const set=view==='set', scoped=set||view==='topic';
  const topic=scoped?course.byTopic.get(ctx.topic?.id):null;
  const pool=set?topic?.sets[setIndex]:scoped?topic?.words:view==='words'?list:course.words;
  const choices=(pool||[]).filter(w=>w.term?.trim() && w.tr?.trim());
  const name=(scoped?topic?.title:view==='words'?'Ekrandaki liste':course.label)+(set?' · Set '+(setIndex+1):'');
  const scope=JSON.stringify([course.id,topic?.id,set?setIndex:null]);
  const {classic,shuffle:mix,reverse,limit}=prefs[mode];
  const match=mode==='match', timed=match&&!classic;
  const size=limit??(set?'all':10);
  const count=Math.min(choices.length,size==='all'?Infinity:size);
  let reason='';
  if(!choices.length) reason='Karşılığı olan kelime yok.';
  else if(match && !canPair(choices)) reason='En az 2 farklı çift gerekiyor.';
  else if(mode==='test' && !sufficient(choices,reverse,4)) reason='Bu test için 4 farklı karşılık gerekiyor.';
  else if(mode==='race' && !sufficient(choices,reverse,3)) reason='Yarış için 3 farklı karşılık gerekiyor.';
  const kind=mode==='race'?'3 can':match&&classic?'Süresiz':formats[mode][classic?0:1];
  const description=[kind,match?'':reverse?'TR → DE':'DE → TR',mix?'Karışık':'',
    timed?'En çok '+Math.min(count,6)+' çift':count+' kelime'].filter(Boolean).join(' · ');
  return {name,scope,originalMode:mode,choices,classic,reverse,mix,count,size,reason,description,
    canReverse:mode==='test' && sufficient(choices,!reverse,4),set};
}

export function round(p) {
  if(p.reason) return null;
  const {choices,count,originalMode:mode}=p;
  const ordered=mode==='cards' && !p.mix;
  // Spread ordered unit/level rounds across the whole scope.
  const source=ordered && !p.set && count<choices.length?
    Array.from({length:count},(_,i)=>choices[Math.floor(i*choices.length/count)]):
    (ordered?choices:shuffle(choices)).slice(0,count);
  if(mode==='match' && !canPair(source)) {
    const first=choices[0];
    const partner=choices.find(w=>key(w.term)!==key(first.term)&&key(w.tr)!==key(first.tr));
    const pair=partner?[first,partner]:[choices.find(w=>key(w.term)!==key(first.term)),choices.find(w=>key(w.tr)!==key(first.tr))];
    return {...p,source:pair.concat(source.filter(w=>!pair.includes(w))).slice(0,count)};
  }
  return {...p,source};
}
