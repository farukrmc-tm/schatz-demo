import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fsrs,createEmptyCard} from '../vendor/ts-fsrs.mjs';
import {buildQuestion} from '../vendor/studydeck.mjs';
import {buildCourse,initialStats,recordPractice,queue,day,shift,preview,filterWords} from '../model.mjs';
import {begin,assess,undo} from '../learning.mjs';
import {writer} from '../store.mjs';
import {planImport,readTable,importChanges,checkText,exercises,gap} from '../vocab.mjs';

const now=new Date(2026,11,14,10);
const later=n=>new Date(+now+n*60000);
const courseFor=words=>buildCourse('b1',null,[],words);
const sample=[{id:'fixture-1',de:'AX',tr:'1',article:'die',plural:'Xs'},{id:'fixture-2',de:'ZY',tr:'2'}];
const course=courseFor(sample);
const one=courseFor(sample.slice(0,1));
const grade=(c,s,n,t=now)=>assess(c,s,s.session.presentation,n,t);
const parse=(str,words=[])=>planImport(readTable(str),words);

test('Tek sütun, BOM, bilinmeyen alan, tırnak, sekme ve iptal',()=>{
  assert.deepEqual(readTable(readFileSync(new URL('../kelimeler.csv',import.meta.url),'utf8')).rows,[]);
  const rows=parse('\uFEFFDeutsch;Türkçe;Ek\r\n"ä;ß""ẞ";"İ ı ş\nğ";Ö\r\n;?;');
  assert.deepEqual(rows[0].value,{de:'ä;ß"ẞ',tr:'İ ı ş\nğ',extra:[['Ek','Ö']]});
  assert.equal(rows[1].line,4);
  assert.throws(()=>importChanges(rows));
  assert.equal(parse('de,tr\n"XY,Z",W')[0].value.de,'XY,Z');
  assert.equal(parse('de\ttr\nXY\tZ')[0].value.tr,'Z');
  assert.equal(parse('de;tr\n"XY;Z')[0].status,'error');
  const before=structuredClone(course.all);
  parse('XY\nZZ',course.all);
  assert.deepEqual(before,course.all);
  const missing=importChanges(parse('XY\nZZ'));
  assert.equal(missing.length,2);
  assert.equal(queue(courseFor(missing),initialStats(),now).daily.length,0);
  assert.equal(queue(courseFor([]),initialStats(),now).daily.length,0);
  const table=readTable('de;tr\nXY;Z');
  const fixed=importChanges(planImport(table,missing,new Map([[2,missing[0].id]])));
  assert.equal(fixed[0].id,missing[0].id);
  assert.equal(begin(courseFor(fixed),initialStats(),now).session.items.length,1);
});
test('Kimlikli güncelleme, aynı dosya ve farklı anlam ayrımı',()=>{
  const file='id;de;tr;Ek\nk;XY;1;silme';
  const words=importChanges(parse(file));
  assert.equal(parse(file,words)[0].status,'duplicate');
  const updated=importChanges(parse('id;de;tr\nk;XZ;2',words));
  assert.equal(updated[0].id,words[0].id);
  assert.deepEqual(updated[0].extra,[['Ek','silme']]);
  const table=readTable('de;tr\nXY;3');
  assert.equal(planImport(table,words)[0].status,'ambiguous');
  assert.notEqual(importChanges(planImport(table,words,new Map([[2,'new']])))[0].id,words[0].id);
  assert.deepEqual(parse('Äß\nÄß').map(r=>r.status),['add','duplicate']);
  assert.equal(parse('de;tr\nXY;1',courseFor([{id:'x',de:'XY',tr:'1'}]).all)[0].status,'duplicate');
});
test('Önizleme, dört not, geç tekrar ve günlük kaydı doğrudan motorla uyuşur',()=>{
  const reference=fsrs({request_retention:.9,enable_fuzz:false});
  for (const n of [1,2,3,4]) {
    const s=begin(course,initialStats(),now);
    const copy=structuredClone(s);
    preview(s,s.session.items[0].key,now);
    assert.deepEqual(s,copy);
    const {event,next}=grade(course,s,n,later(1));
    const ref=reference.next(createEmptyCard(later(1)),later(1),n);
    assert.deepEqual(event.card,JSON.parse(JSON.stringify(ref.card)));
    assert.deepEqual(event.log,JSON.parse(JSON.stringify(ref.log)));
    assert.equal(next.history[day(now)].unique,1);
    assert.equal(next.session.items[0].id,'fixture-2');
    assert.throws(()=>assess(course,next,s.session.presentation,n,later(1)));
    const past=shift(now,30);
    const delayed=grade(one,begin(one,{...next,session:null},past),n,past);
    assert.deepEqual(delayed.event.card,JSON.parse(JSON.stringify(reference.next(ref.card,past,n).card)));
  }
});
test('Erken tekrar, kardeş kart, yeni sınırı, gün değişimi ve geri alma',()=>{
  const first=begin(one,initialStats(),now);
  const {next}=grade(one,first,1);
  assert.equal(begin(one,next,later(.9)),undefined);
  const second=begin(one,next,later(1));
  const after=grade(one,second,3,later(1)).next;
  assert.equal(after.history[day(now)].unique,1);
  assert.equal(after.history[day(now)].total,2);
  const rollback=undo(one,after,later(2)).next;
  assert.deepEqual(rollback.cards,next.cards);
  assert.deepEqual(rollback.history,next.history);
  assert.notEqual(rollback.session.presentation,second.session.presentation);
  assert.equal(queue(course,{...next,limit:1},now).daily.length,0);
  assert.equal(queue(course,{...next,limit:1,goal:1},later(1)).daily[0].id,'fixture-1');
  assert.equal(queue(course,{...next,limit:1},shift(now,1)).daily.length,2);
  const article=grade(one,begin(one,{...next,direction:'article'},now),1).next;
  assert.deepEqual(article.cards['fixture-1'],next.cards['fixture-1']);
  assert.equal(article.history[day(now)].unique,1);
  assert.equal(queue(one,article,later(2)).daily.length,1);
  assert.equal(queue(course,{...article,direction:"de"},later(2)).daily[1].id,'fixture-2');
});
test('Sadece ilk vadeli yanıt hatırlamaya girer, serbest hatalar planı değiştirmez',()=>{
  const s=grade(one,begin(one,initialStats(),now),4).next;
  const date=shift(now,9);
  const t=grade(one,begin(one,s,date),1,date).next;
  const copy=structuredClone(t);
  recordPractice(t,'fixture-1',1,'test',date);
  assert.deepEqual(t.cards,copy.cards);
  assert.deepEqual(t.history,copy.history);
  assert.deepEqual(t.corrections,['fixture-1']);
  assert.deepEqual(t.history[day(date)].recall,{'fixture-1':{skill:'de',success:false}});
  assert.equal(t.practice[day(date)].test.total,1);
});
test('Kayıt hatasında aynı sunum yeniden denenir',async()=>{
  const s=begin(one,initialStats(),now);
  const {next,event}=grade(one,s,3);
  let attempts=0;
  const write=writer({async commit(){if(!attempts++) throw Error('dolu');return 1;}},'b1',s);
  await assert.rejects(write(next,[],event));
  assert.equal(s.session.presentation,event.id);
  assert.deepEqual(s.cards,{});
  await write(next,[],event);
  assert.deepEqual(s.cards,next.cards);
  assert.equal(s.session,null);
});
test('Yazma, boşluk ve arama ayrı kurallar kullanır',()=>{
  assert.equal(checkText('a\u0308 ß',['ä ß']).correct,true);
  assert.equal(checkText('ss',['ß']).correct,false);
  assert.equal(checkText('ax',['AX']).correct,false);
  const items=courseFor([{id:'x',de:'Äöüß',tr:'İıŞğ',exampleDe:'X Äöüß.'}]);
  assert.equal(filterWords(items.words,initialStats(),'all','','aeoeuess').length,1);
  assert.equal(exercises(items.words,'gap')[0].answer,'Äöüß');
  assert.equal(gap({term:'A',exampleDe:'A A'}),undefined);
  assert.equal(gap({term:'A',exampleDe:'XA'}),undefined);
  assert.equal(exercises(course.words,'article').length,1);
  assert.equal(exercises(course.words,'plural')[0].prompt,'AX');
});
test('Aynı sorunun başka karşılığı çeldirici olmaz',()=>{
  const words=[['A','X'],['A','Y'],['B','Y'],['C','Z']].map(([term,definition],id)=>({id,term,definition}));
  const q=buildQuestion('mc',words[0],words);
  assert.deepEqual(q.options.map(o=>o.text).sort(),['X','Z']);
});

test('A1, A2 ve TestDaF dosyaları özgün Git nesneleriyle birebir aynı',()=>{
  const original={'a1.mjs':'54eb1c52a7e76cc1fb61e4e64d4b7f9954ff1ad5',
    'a2.mjs':'7e0a03589ee79411f2f792a2d4f0780451b5e858',
    'data.json':'bdcd93ca4751648ce23b90920ff575d962b82328'};
  for(const [path,hash] of Object.entries(original)) {
    const bytes=readFileSync(new URL('../'+path,import.meta.url));
    assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),hash);
  }
});
test('Kişisel düzenleme, arşiv ve yeni anlam özgün kartı silmez',()=>{
  const s=grade(one,begin(one,initialStats(),now),4).next;
  const old=structuredClone(s.cards);
  const w=sample[0];
  assert.equal(queue(courseFor([{...w,archived:true}]),s,now).daily.length,0);
  assert.equal(queue(courseFor([{...w,tr:'1a'}]),s,now).upcoming.length,1);
  assert.equal(queue(courseFor([{...w,sense:'2'}]),s,now).daily.length,1);
  assert.deepEqual(s.cards,old);
  assert.equal(parse('AX, -n')[0].value.de,'AX, -n');
});
test('Gece yarısı ve yaz saati geçişinde yerel gün ile UTC vadesi bağımsız',()=>{
  const zone=process.env.TZ;
  try {
    process.env.TZ='Europe/Berlin';
    for(const month of [2,9]) {
      const date=new Date(2026,month,month===2?28:24,23,59,45);
      const {next,event}=grade(one,begin(one,initialStats(),date),1,date);
      const due=new Date(+date+60000);
      assert.notEqual(day(date),day(due));
      assert.equal(queue(one,next,due).today,0);
      assert.equal(queue(one,next,due).due.length,1);
      assert.equal(+new Date(event.card.due),+due);
      assert.equal(day(shift(date,1)),day(due));
      process.env.TZ='Europe/Istanbul';
      assert.equal(queue(one,next,due).due.length,1);
      assert.equal(next.history[event.date].total,1);
      process.env.TZ='Europe/Berlin';
    }
  } finally {
    if(zone===undefined) delete process.env.TZ;
    else process.env.TZ=zone;
  }
});
