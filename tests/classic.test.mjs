import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildCourse, initialStats, readStats} from '../model.mjs';
import {canPair, pairPool, makeColumns, replacePair, reviewQueue, fourChoices, savedMatch, Classic} from '../classic.mjs';

globalThis.cancelAnimationFrame=()=>{};
globalThis.window={scrollTo(){}};
const data=JSON.parse(readFileSync(new URL('../data.json',import.meta.url)));
const courses=['a1','a2','testdaf'].map(id=>buildCourse(id,data));
test('All sets support five distinct pairs, independent movement and four choices in both directions',()=>{
  for (const course of courses) for (const words of course.topics.flatMap(t=>t.sets)) {
    const pool=pairPool(words);
    assert.ok(canPair(words));
    let board=makeColumns(pool,{});
    const counts={};
    for(let n=0;n<12;n++) {
      const {left,right}=board;
      assert.equal(left.length,5);
      assert.equal(new Set(left.map(id=>course.byId.get(id).term)).size,5);
      assert.equal(new Set(right.map(id=>course.byId.get(id).tr)).size,5);
      assert.deepEqual(new Set(left),new Set(right));
      assert.notDeepEqual(left,right);
      const id=left[n%5];
      counts[id]=(counts[id]||0)+1;
      board=replacePair(pool,board,counts,id);
      assert.ok(!board.left.includes(id));
      for (const side of ['left','right']) assert.ok(board[side].every((id,i)=>id!==(side==='left'?left:right)[i]));
    }
    for (const word of words) for (const reversed of [true,false]) {
      const q=fourChoices(word,words,course,reversed);
      assert.equal(q.type,'mc');
      assert.equal(q.options.length,4);
      assert.equal(new Set(q.options.map(o=>o.text)).size,4);
      assert.equal(q.options.filter(o=>o.correct).length,1);
      assert.equal(q.prompt,reversed?word.tr:word.term);
    }
  }
});

test('Small saved lists can use course distractors and avoid ambiguous pairs',()=>{
  const course=courses[0], [w]=course.words;
  assert.equal(fourChoices(w,[w],course,true).options.length,4);
  const words=[w,{...w,id:'2',tr:'X'},{...w,id:'3',term:'Y'}];
  assert.equal(canPair(words.slice(0,2)),false);
  assert.equal(canPair(words),true);
  const board=makeColumns(pairPool(words),{2:1,3:1});
  assert.deepEqual(new Set(board.left),new Set(['2','3']));
});

test('Classic ratings weight the next test and the question queue refills',()=>{
  const course=courses[0], source=course.words.slice(0,10);
  const [a,b,c]=source.map(w=>w.id);
  const order=reviewQueue(source,{[a]:1,[b]:2,[c]:3},a);
  assert.notEqual(order[0],a);
  assert.deepEqual([a,b,c].map(id=>order.filter(s=>s===id).length),[4,2,1]);
  const session=new Classic({host:{},course,source,choices:source,stats:initialStats(),originalMode:'test'});
  const seen=[];
  for (let i=0;i<30;i++) {
    seen.push(session.question.id);
    session.nextQuestion();
  }
  for(let i=0;i<30;i+=10) assert.equal(new Set(seen.slice(i,i+10)).size,10);
  assert.notEqual(seen[9],seen[10]);
  assert.notEqual(seen[19],seen[20]);
});

test('Paused match restores the board and score only for the original level',()=>{
  const course=courses[0], source=course.words.slice(0,10), stats=initialStats();
  const game=new Classic({host:{},course,source,stats,originalMode:'match',save:()=>{}});
  game.score(game.board.left[0],false);
  const restored=readStats(course,()=>JSON.stringify(stats));
  const resume=savedMatch(course,restored);
  assert.equal(resume.wrong,1);
  assert.deepEqual(resume.left,game.board.left);
  assert.deepEqual(resume.right,game.board.right);
  assert.equal(savedMatch(courses[1],restored),null);
});
