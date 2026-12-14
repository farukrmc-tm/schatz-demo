import {createEmptyCard} from '../vendor/ts-fsrs.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {
  buildCourse, labels, readStats, storageKey, initialStats, day, shift, streak,
  Rating, State, preview, engine, isDue, queue, filterWords, searchKey
} from '../model.mjs';
import {buildTest, buildDeck, makeBoard, selectTile, fallDuration} from '../vendor/studydeck.mjs';

// Reproduce historical v2 mixed practice records for migration tests only.
function legacyGrade(stats, id, grade, mode, now = new Date()) {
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

const raw = readFileSync(new URL('../data.json',import.meta.url));
const catalog = JSON.parse(raw);
const exam = buildCourse('testdaf',catalog);
const [first,second] = exam.words;
const now = new Date(2026,11,13,10);
const afterMinutes = n => new Date(+now+n*60000);

test('Original TestDaF asset, order, topics and sets', () => {
  const sha = createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
  assert.equal(sha,'bdcd93ca4751648ce23b90920ff575d962b82328');
  assert.equal(exam.byId.size,1696);
  assert.equal(exam.topics.length,26);
  const sets = exam.topics.flatMap(t=>t.sets);
  assert.equal(sets.length,159);
  assert.deepEqual(sets.flat().map(w=>w.id),catalog.words.map(w=>w.id));
  for (const topic of exam.topics) {
    assert.equal(topic.words.length,topic.count);
    assert.ok(topic.sets.every((s,i)=>s.length===10 || (i===topic.sets.length-1 && s.length<20)));
  }
});

test('Levels never borrow TestDaF words or share progress, even with the same word ID', () => {
  assert.deepEqual(Object.values(labels),['A1','A2','B1','B2','TestDaF']);
  assert.equal(new Set(Object.keys(labels).map(storageKey)).size,5);
  const store = new Map();
  for (const id of ['a1','a2','b1','b2']) {
    const empty=buildCourse(id,catalog,[]);
    assert.equal(empty.words.length,0);
    const tiny=buildCourse(id,catalog,[{id:'unit',title:id,words:[{id:first.id,de:'A',tr:'B'}]}]);
    assert.equal(tiny.topics[0].sets[0].length,1);
    const stats=readStats(tiny,key=>store.get(key));
    assert.deepEqual(stats,initialStats());
    legacyGrade(stats,first.id,Rating.Good,'cards',now);
    store.set(storageKey(id),JSON.stringify(stats));
  }
  assert.deepEqual(readStats(exam,key=>store.get(key)),initialStats());
});

test('FSRS previews match the four first-review intervals and survive reload', () => {
  const stats=initialStats();
  assert.deepEqual(preview(stats,first.id,now).map(p=>p.wait),['1 dk','6 dk','10 dk','8 gün']);
  assert.deepEqual(stats,initialStats());
  const cards=exam.words.slice(0,4).map((w,i)=>legacyGrade(stats,w.id,i+1,'cards',now));
  assert.deepEqual(cards.map(c=>Date.parse(c.due)-now),[1,6,10,8*1440].map(m=>m*60000));
  stats.saved.push(first.id);
  const restored=readStats(exam,()=>JSON.stringify(stats));
  assert.deepEqual(restored,stats);
  const later=legacyGrade(restored,exam.words[2].id,Rating.Good,'cards',afterMinutes(10));
  assert.equal(later.reps,2);
  assert.equal(later.state,State.Review);
  assert.ok(Date.parse(later.due)>+afterMinutes(1440));
  assert.throws(()=>legacyGrade(restored,first.id,5,'cards',now));
});

test('Legacy v2 records retain their due dates and remain in scheduling order', () => {
  const stats=initialStats();
  assert.equal(queue(exam,stats,now).daily.length,10);
  const original=legacyGrade(stats,first.id,Rating.Easy,'cards',now).due;
  assert.equal(queue(exam,stats,now).daily.length,9);
  assert.equal(legacyGrade(stats,first.id,Rating.Good,'test',afterMinutes(1)).due,original);
  const again=legacyGrade(stats,first.id,Rating.Again,'race',afterMinutes(2));
  assert.ok(again.due<original);
  assert.equal(stats.history[day(now)].unique,1);
  const atDue=new Date(again.due);
  assert.equal(queue(exam,stats,new Date(+atDue-1)).due.length,0);
  const q=queue(exam,stats,atDue);
  assert.equal(q.daily[0].id,first.id);
  assert.equal(q.daily[1].id,second.id);
  assert.equal(filterWords(exam.words,stats,'due','','',atDue).length,1);
  legacyGrade(stats,first.id,Rating.Good,'cards',shift(now,1));
  assert.equal(streak(stats,shift(now,1)),2);
  assert.equal(streak(stats,shift(now,2)),2);
  assert.equal(streak(stats,shift(now,3)),0);
});

test('Search, bookmarks, and stale storage', () => {
  assert.equal(searchKey('  STRAẞE  ÖİĞŞÇÜ '),'strasse oigscu');
  const stats=readStats(exam,()=>JSON.stringify({saved:[first.id,'removed',first.id],cards:{[second.id]:{}},goal:0}));
  assert.deepEqual(stats.saved,[first.id]);
  assert.equal(stats.goal,10);
  assert.deepEqual(stats.cards,{});
  assert.deepEqual(filterWords(exam.words,stats,'saved',first.category,'baslatilmak'),[first]);
  assert.deepEqual(readStats(exam,()=>'{'),initialStats());
});

test('StudyDeck mixes question types, supports reverse study and replays missed IDs', () => {
  const words=exam.words.slice(0,15);
  const copy=words.slice();
  for (const reversed of [false,true]) {
    const questions=buildTest(words,words,reversed);
    assert.equal(questions.filter(q=>q.type==='tf').length,5);
    for (const q of questions) {
      const card=exam.byId.get(q.id);
      assert.equal(q.prompt,reversed?card.definition:card.term);
      assert.equal(q.correctText,reversed?card.term:card.definition);
      assert.equal(q.options.filter(o=>o.correct).length,1);
      assert.equal(q.options.length,q.type==='tf'?2:4);
      assert.equal(new Set(q.options.map(o=>o.text)).size,q.options.length);
      if (q.type==='tf') assert.equal(q.options[0].correct,q.shown===q.correctText);
    }
  }
  const race=buildTest(words,words,false,true);
  assert.ok(race.every(q=>q.options.length===3 && fallDuration(0,q)>fallDuration(8,q)));
  assert.deepEqual(buildDeck(words,[second.id,first.id]),[second,first]);
  assert.deepEqual(words,copy);
});

test('StudyDeck matching avoids duplicate texts and records missed pairs once', () => {
  const board=makeBoard([first,second,{...first,id:'duplicate'}]);
  assert.equal(board.tiles.length,4);
  const pair=id=>board.tiles.map((t,i)=>t.pairId===id?i:-1).filter(i=>i>=0);
  const [a,b]=pair(0), [c,d]=pair(1);
  assert.equal(selectTile(board,a).state,'selected');
  assert.equal(selectTile(board,c).state,'miss');
  assert.equal(board.mistakes,1);
  selectTile(board,b);
  assert.equal(selectTile(board,a).firstTry,false);
  assert.equal(selectTile(board,a),undefined);
  selectTile(board,d);
  assert.equal(selectTile(board,c).finished,true);
  assert.equal(board.matchedCount,4);
});

test('A1 keeps all 24 PDF pages in unit and column order', () => {
  const course=buildCourse('a1');
  assert.equal(course.byId.size,1241);
  assert.deepEqual(course.topics.map(t=>t.words.length),[91,123,112,112,97,95,97,112,104,92,105,101]);
  assert.equal(course.topics.flatMap(t=>t.sets).length,120);
  const counts=[66,25,73,50,63,49,64,48,71,26,62,33,63,34,66,46,65,39,62,30,61,44,63,38];
  assert.deepEqual(course.words.map(w=>w.pdfPage),counts.flatMap((n,i)=>Array(n).fill(i+1)));
  assert.ok(course.words.every(w=>w.term && w.tr && w.topic && !exam.byId.has(w.id)));
  assert.equal(course.words[0].term,'der Name, -n');
  assert.equal(course.words[2].term,'dein (Wie ist dein Name?)');
  assert.equal(course.words.at(-1).tr,'dilemek, istemek');
  assert.equal(queue(course,initialStats()).daily[0].id,course.words[0].id);
});

test('A2 preserves both columns of the 24 PDF pages, including wrapped sentences', () => {
  const course=buildCourse('a2');
  const a1=buildCourse('a1');
  assert.equal(course.byId.size,1160);
  assert.deepEqual(course.topics.map(t=>t.words.length),[72,108,98,88,97,105,111,117,95,94,78,97]);
  const sets=course.topics.flatMap(t=>t.sets);
  assert.equal(sets.length,109);
  assert.deepEqual(sets.flat(),course.words);
  const counts=[60,12,60,48,60,38,60,28,60,37,60,45,60,51,60,57,60,35,60,34,60,18,60,37];
  assert.deepEqual(course.words.map(w=>w.pdfPage),counts.flatMap((n,i)=>Array(n).fill(i+1)));
  assert.ok(course.words.every(w=>w.term && w.tr && !exam.byId.has(w.id) && !a1.byId.has(w.id)));
  assert.equal(course.words[0].term,'geboren sein');
  assert.equal(course.words[30].term,'der Verein, -e');
  assert.equal(course.byId.get('a2-06-023').term,'Wo möchten Sie sitzen: am Gang oder Fenster?');
  assert.equal(course.byId.get('a2-11-034').term,'Mit wem hast du dich so lang unterhalten?');
  assert.equal(course.byId.get('a2-11-036').term,'Ich erinnere mich noch an den letzten Ausflug.');
  assert.equal(course.words.at(-1).tr,'her zamanki gibi');
});
