import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

test('Offline start under a GitHub Pages subdirectory with no outside requests', async () => {
  const scope='https://example.test/schatz-demo/';
  const url=path=>new URL(path,scope).href;
  const files=new Map(), events={}, removed=[];
  const cache={
    async addAll(requests) {
      for (const {url:href} of requests) {
        assert.ok(href.startsWith(scope));
        const path=href.slice(scope.length);
        files.set(href,readFileSync(new URL('../'+path,import.meta.url)));
      }
    },
    match:key=>files.get(key)
  };
  const stale='schatz-2:'+scope+':old';
  const caches={
    open:async()=>cache, keys:async()=>[stale,'unrelated','schatz-2:https://example.test/other/:old'],
    delete:async key=>removed.push(key)
  };
  const self={registration:{scope},skipWaiting(){},clients:{claim(){}},addEventListener:(event,fn)=>events[event]=fn};
  runInNewContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),{
    self,caches,Request,URL,fetch(){throw Error('No network');}
  });
  for (const name of ['install','activate']) {
    let task;
    events[name]({waitUntil:p=>task=p});
    await task;
  }
  assert.deepEqual(removed,[stale]);
  async function offline(path,method='GET') {
    let result;
    events.fetch({request:{url:url(path),method},respondWith:p=>result=p});
    return result;
  }
  assert.equal(await offline('./'),files.get(url('index.html')));
  assert.match((await offline('./?start=1')).toString(),/schatz\.mjs/);
  assert.equal(JSON.parse(await offline('data.json')).words.length,1696);
  assert.equal(await offline('https://example.test/other/data.json'),undefined);
  assert.equal(await offline('index.html','POST'),undefined);
  // Every browser-side module, font and image referenced by a cached file must be cached too.
  for (const [source,bytes] of files) {
    if (!/\.(mjs|html|css)$/.test(source)) continue;
    for (const [,path] of bytes.toString().matchAll(/(?:from |src=|href=|url\(|fetch\()['"]([^'"]+)['"]/g)) {
      if (!/\.(mjs|css|svg|woff2|json|webmanifest)$/.test(path)) continue;
      const href=new URL(path,source).href;
      assert.ok(files.get(href)?.length,'Missing '+href);
    }
  }
});

test('No media or automatic speech outside the dedicated pronunciation control',()=>{
  const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
  assert.match(source('index.html'), /content="media-src 'none'"/);
  assert.match(source('pronounce.mjs'),/v\.localService/);
  assert.match(source('schatz.mjs'),/el\.isConnected && event\.isTrusted/);
  const app=['german.mjs','vocab.mjs','personal.mjs','learning.mjs','session.mjs','store.mjs','index.html','sw.js','schatz.mjs','ui.mjs','practice.mjs','classic.mjs','model.mjs','vendor/studydeck.mjs'].map(source).join('\n');
  assert.doesNotMatch(app,/<(?:audio|video)\b|\b(?:Audio|(?:webkit)?AudioContext|speechSynthesis|SpeechSynthesisUtterance|AudioWorklet)\b|\.(?:mp3|wav|ogg|m4a)\b/i);
});
