import {termText} from './german.mjs';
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
export function plan(ctx,mode,prefs) {
  const {course,view,setIndex}=ctx;
  const topic=view==='set'?course.byTopic.get(ctx.topic?.id):null;
  const pool=topic?.sets[setIndex]||[];
  const choices=pool.filter(w=>w.term?.trim() && w.tr?.trim())
    .map(w=>w.article?{...w,term:termText(w)}:w);
  const name='Set '+(setIndex+1)+' · '+topic?.title;
  const scope=JSON.stringify([course.id,topic?.id,setIndex]);
  const {classic,shuffle:mix,reverse,limit}=prefs[mode];
  const match=mode==='match', timed=match&&!classic;
  const size=limit??'all';
  const count=Math.min(choices.length,size==='all'?Infinity:size);
  let reason='';
  if(!choices.length) reason='Karşılığı olan kelime yok.';
  else if(match && !canPair(choices)) reason='En az 2 farklı çift gerekiyor.';
  else if(mode==='test' && !sufficient(choices,reverse,4)) reason='Bu test için 4 farklı karşılık gerekiyor.';
  else if(mode==='race' && !sufficient(choices,reverse,3)) reason='Yarış için 3 farklı karşılık gerekiyor.';
  const kind=mode==='race'?'3 can':match&&classic?'Süresiz':mode==='test'&&classic?'4 seçenek':formats[mode][classic?0:1];
  const description=[kind,match?'':reverse?'TR\u00a0→\u00a0DE':'DE\u00a0→\u00a0TR',mix?'Karışık':'',
    timed?'En çok '+Math.min(count,6)+' çift':count<choices.length?count+' kelime':''].filter(Boolean).join(' · ');
  return {name,scope,originalMode:mode,choices,classic,reverse,mix,count,size,reason,description,
    canReverse:mode==='test' && sufficient(choices,!reverse,4)};
}

export function round(p) {
  if(p.reason) return null;
  const {choices,count,originalMode:mode}=p;
  const ordered=mode==='cards' && !p.mix;
  const source=(ordered?choices:shuffle(choices)).slice(0,count);
  if(mode==='match' && !canPair(source)) {
    const first=choices[0];
    const partner=choices.find(w=>key(w.term)!==key(first.term)&&key(w.tr)!==key(first.tr));
    const pair=partner?[first,partner]:[choices.find(w=>key(w.term)!==key(first.term)),choices.find(w=>key(w.tr)!==key(first.tr))];
    return {...p,source:pair.concat(source.filter(w=>!pair.includes(w))).slice(0,count)};
  }
  return {...p,source};
}
