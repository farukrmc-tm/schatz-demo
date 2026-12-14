import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCourse} from '../model.mjs';
import {plan,round,readPreferences} from '../modes.mjs';
import {buildQuestion} from '../vendor/studydeck.mjs';

const course=buildCourse('a1'),topic=course.topics[0];
const ctx={course,topic,setIndex:0,view:'set'};
const defaults=readPreferences(null);
test('Sets are resolved from current IDs. Only preferences survive a switch.',()=>{
  const prefs=readPreferences(JSON.stringify({test:{reverse:true,limit:20,scope:'stale'}}));
  for(const t of course.topics.slice(0,2)) for (const [setIndex,words] of t.sets.entries()) {
    const page={...ctx,topic:t,setIndex};
    for(const mode of Object.keys(defaults)) {
      const r=round(plan(page,mode,prefs));
      assert.equal(r.reverse,mode==='test');
      assert.deepEqual(new Set(r.source),new Set(words));
      assert.deepEqual(r.choices,words);
      if(mode==='test'||mode==='race') {
        const q=buildQuestion('mc',r.source[0],r.choices,r.reverse,mode==='race'?3:4);
        assert.ok(q.options.every(o=>words.some(w=>o.text===(r.reverse?w.term:w.tr))));
      }
    }
    assert.deepEqual(round(plan(page,'cards',defaults)).source,words);
  }
  assert.equal(prefs.test.limit,20);
  assert.equal(round(plan({...ctx,view:'topic'},'test',prefs)).source.length,20);
  assert.deepEqual(plan({...ctx,view:'topic'},'test',prefs).choices,topic.sets.flat());
  assert.deepEqual(plan({...ctx,view:'study'},'test',prefs).choices,course.words);
});
test('Insufficient, ambiguous, missing and untranslated entries stay scoped',()=>{
  const list=(mode,words)=>plan({...ctx,view:'words'},mode,defaults,words);
  const w=topic.words[0];
  for(const mode of Object.keys(defaults)) {
    assert.equal(round(list(mode,[])),null);
    assert.equal(round(list(mode,[{...w,tr:' '}])),null);
    assert.equal(round(plan({...ctx,setIndex:1000},mode,defaults)),null);
  }
  assert.equal(round(list('cards',[w])).count,1);
  assert.equal(round(list('match',[w])),null);
  assert.equal(round(list('race',topic.words.slice(0,2))),null);
  assert.match(list('test',topic.words.slice(0,3)).reason,/4 farklı/);
  assert.equal(round(list('test',topic.words.slice(0,4).map(x=>({...x,term:w.term})))),null);
});
test('All is dynamic and preferences contain no past page identifiers',()=>{
  const prefs=readPreferences('{"test":{"limit":"all","setIndex":5,"classic":false}}');
  assert.ok(!('setIndex' in prefs.test));
  assert.match(plan(ctx,'test',prefs).description,/Karma test/);
  assert.equal(plan({...ctx,view:'topic'},'test',prefs).count,topic.words.length);
  assert.equal(plan({...ctx,setIndex:topic.sets.length-1},'test',prefs).count,topic.sets.at(-1).length);
  assert.deepEqual(readPreferences('not JSON'),defaults);
});
