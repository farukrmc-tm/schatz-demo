import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {buildCourse,initialStats} from '../model.mjs';
import {studyPage,topicList,library,progressPage} from '../ui.mjs';

const catalog=JSON.parse(readFileSync(new URL('../data.json',import.meta.url)));
const course=buildCourse('testdaf',catalog);
const topic=course.byTopic.get('5.3');
const ctx={course,topic,stats:initialStats(),setIndex:0,limit:'all',visible:40};
const count=(s,re)=>[...s.matchAll(re)].length;

test('Chemistry opens its first ten terms and four direct actions without any setup form',()=>{
  const html=studyPage(ctx);
  assert.equal(count(html,/class="word-row"/g),10);
  assert.equal(count(html,/data-a="play"/g),4);
  assert.match(html,/das Element, Elemente/);
  assert.doesNotMatch(html,/data-a="setup"|Kelime grubu|<dialog|id="limit"/);
  assert.match(html,/id="options" hidden/);
  assert.equal(count(studyPage({...ctx,setIndex:-1}),/class="word-row"/g),41);
  assert.equal(count(topicList(ctx,'kimya'),/class="topic"/g),1);
  assert.match(topicList(ctx,'Chemie'),/#set\/testdaf\/5.3\/1/);
});
test('One side of the list can be covered, including filtered dictionary results',()=>{
  for(const hiddenSide of ['de','tr']){
    const html=studyPage({...ctx,hiddenSide});
    assert.equal(count(html,/class="reveal-cell"/g),10);
    assert.ok(!html.includes(hiddenSide==='de'?'das Element, Elemente':'>element</button>'));
  }
  const saved={...ctx.stats,saved:[topic.words[0].id]};
  const html=library({...ctx,stats:saved,filter:'saved',query:'Element',hiddenSide:'tr'});
  assert.equal(count(html,/class="word-row"/g),1);
  assert.equal(count(html,/class="reveal-cell"/g),1);
  assert.match(html,/aria-label="Eşleştirme" disabled/);
  for(const key of ['saved','new','seen','due']) assert.ok(progressPage(ctx).includes('#words/testdaf/'+key));
});
test('Every topic has a local illustration available offline and links to its own sets',()=>{
  for(const id of ['a1','a2','testdaf']){
    const course=buildCourse(id,catalog);
    for(const topic of course.topics) {
      const html=studyPage({...ctx,topic,course});
      const pic=html.match(/src="(assets\/topics\/[^"]+)"/)?.[1];
      assert.ok(pic && existsSync(new URL('../'+pic,import.meta.url)));
      assert.equal(count(html,/class="set-row"/g),topic.sets.length);
      assert.ok(html.includes('#set/'+id+'/'+topic.id+'/1'));
    }
  }
});

test('The four modes stay one tap away, even when optional variants are on',()=>{
  const html=studyPage({...ctx,alternate:{test:true,match:true,cards:true},options:true});
  assert.deepEqual([...html.matchAll(/data-a="play" data-id="(\w+)"/g)].map(m=>m[1]),
    ['cards','test','match','race']);
  for (const name of ['Kartlar','Test','Eşleştirme','Zamana karşı']) {
    assert.ok(html.includes('aria-label="'+name+'"'));
  }
  assert.equal(count(html,/data-mode="\w+" checked/g),3);
  assert.doesNotMatch(html,/data-a="alternate"/);
  assert.ok(html.includes('data-a="topics" aria-haspopup="dialog"'));
});
