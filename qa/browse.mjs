import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {mkdirSync,readFileSync} from 'node:fs';
import {extname} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript',
  '.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if (!/^\/demo\/[\w./-]*$/.test(path)||path.includes('..')) return res.writeHead(404).end();
  const file=path.slice(6)||'index.html';
  try {
    const bytes=readFileSync('dist/'+file);
    res.writeHead(200,{'Content-Type':(types[extname(file)]||'text/plain')+'; charset=utf-8'});
    res.end(bytes);
  } catch {res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/demo/';
const browser=await chromium.launch(process.env.CHROME_CHANNEL?{channel:process.env.CHROME_CHANNEL}:{});
const errors=[];
let page;
const dir='qa-results/';
mkdirSync(dir,{recursive:true});
const shot=async name=>{
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:dir+name+'.png',animations:'disabled'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflow');
};
const btn=(name,id)=>page.locator('[data-a="'+name+'"]'+(id?'[data-id="'+id+'"]':'')).first();
const act=async(name,id)=>btn(name,id).click();
const path=async hash=>{await page.goto(url+hash);await page.waitForSelector('#main');};
const open=async context=>{
  page=await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(url))errors.push('external request');});
};
const count=()=>page.evaluate(async()=>{
  const {openStore}=await import('./store.mjs');
  const db=await openStore();
  const {stats}=await db.load('b1');
  db.close();
  return Object.values(stats.history).reduce((n,h)=>n+h.total,0);
});
try {
  console.log(browser.version());
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  await open(ctx);
  const cold=[];
  for(let i=0;i<3;i++) {
    const temp=await browser.newContext();
    const p=await temp.newPage();
    await p.goto(url+'#study/a1');
    await p.waitForSelector('.hero');
    cold.push(await p.evaluate(()=>performance.now()));
    await temp.close();
  }
  console.log('Fresh context to hero ms',cold);
  await page.addInitScript(()=>{if(!localStorage.getItem('schatz:v2:a1'))
    localStorage.setItem('schatz:v2:a1',JSON.stringify({saved:['a1-01-001'],goal:15}));});
  await path('#study/a1');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.setViewportSize({width:820,height:1048});
  await shot('01-home');
  await page.setViewportSize({width:390,height:844});
  await shot('02-mobile');
  await act('daily');
  await btn('flip').waitFor();
  assert.equal(await page.locator('.planned .solution').count(),0);
  const y=await page.locator('.recall h2').boundingBox();
  await shot('03-front');
  await act('flip');
  assert.equal(await page.locator('.ratings button').count(),4);
  assert.equal((await page.locator('.recall h2').boundingBox()).y,y.y);
  await shot('04-back');
  await act('exit');
  await path('#words/a1');
  await page.waitForSelector('#search');
  await shot('05-library');
  assert.equal(await btn('save','a1-01-001').getAttribute('aria-pressed'),'true');
  const timings=await page.evaluate(async()=>{
    const times=[],frames=[],search=document.querySelector('#search');
    for(let i=0;i<10;i++){
      const a=performance.now();
      search.value=i%2?'':'e';
      search.dispatchEvent(new Event('input',{bubbles:true}));
      document.querySelector('#results').getBoundingClientRect();
      times.push(performance.now()-a);
    }
    let t=await new Promise(requestAnimationFrame);
    for(let i=0;i<30;i++){
      scrollBy(0,25);
      const n=await new Promise(requestAnimationFrame);
      frames.push(n-t);t=n;
    }
    scrollTo(0,0);
    return [times,frames].map(a=>[a.length,a.reduce((x,y)=>x+y,0)/a.length,Math.max(...a)]);
  });
  console.log('Search & scroll n mean max ms',timings);
  await act('word');
  await shot('06-detail');
  await act('close');
  await path('#progress/a1');
  await shot('07-stats');
  await path('#study/b1');
  await btn('upload').waitFor();
  await shot('08-empty');
  await act('upload');
  const list='almanca;turkce;artikel;cogul;ornek_de;id\nAX;X1;die;Xw;X AX.;x\nBY;X2;;;;y\nCZ;;;;;z';
  await page.fill('#paste',list);
  await act('preview');
  await shot('09-import');
  await act('close');
  assert.equal(await btn('daily').count(),0);
  await act('upload');
  await page.setInputFiles('#file',{name:'fixture.csv',mimeType:'text/csv',buffer:Buffer.from('\uFEFF'+list)});
  await page.waitForFunction(()=>document.querySelector('#paste').value.includes('AX'));
  await act('preview');
  await act('import-ok');
  await btn('daily').waitFor();
  await act('daily');
  await act('flip');
  assert.equal(await count(),0);
  await page.close();
  await ctx.setOffline(true);
  await open(ctx);
  await path('#study/b1');
  await act('daily');
  await btn('flip').waitFor();
  assert.equal(await page.locator('.solution').count(),0);
  await act('flip');
  await btn('grade','3').evaluate(b=>{b.click();b.click();});
  await btn('undo').waitFor();
  assert.equal(await count(),1);
  await page.close();
  await open(ctx);
  await path('#study/b1');
  await act('daily');
  await page.getByRole('heading',{name:'BY'}).waitFor();
  await act('undo');
  await page.getByRole('heading',{name:'die AX'}).waitFor();
  assert.equal(await count(),0);
  for(let i=0;i<2;i++) {
    await act('flip');
    await act('grade','4');
    await page.locator(i?'.finished':'[data-a="flip"]').waitFor();
  }
  await shot('10-done');
  assert.equal(await count(),2);
  await act('exit');
  await act('exercises');
  await act('drill','article');
  assert.equal(await page.locator('.recall').innerText().then(t=>t.includes('die')),false);
  await act('check','das');
  await act('next');
  await act('check','die');
  await act('next');
  await act('exit');
  assert.equal(await count(),2);
  await act('exercises');
  await act('drill','gap');
  await page.fill('#typed','X');
  await act('check');
  await shot('11-correction');
  await act('exit');
  await path('#words/b1');
  await page.fill('#search','AX');
  assert.equal(await page.locator('.word-row').count(),1);
  await act('word');
  await act('edit');
  await page.fill('#v-tr','X1 '+('İ ı Ş ö Ä ß ẞ '.repeat(14)));
  await act('store-word');
  await page.waitForSelector('dialog',{state:'hidden'});
  await page.setViewportSize({width:320,height:650});
  await act('theme');
  await page.addStyleTag({content:'body,body button,body select,.word-row button strong {font-size:20px}'});
  await shot('12-small');
  await act('word');
  await shot('13-long');
  await act('archive');
  await act('filter','archived');
  await act('word');
  await act('archive');
  await page.waitForSelector('dialog',{state:'hidden'});
  await page.setViewportSize({width:430,height:845});
  await act('upload');
  await page.fill('#paste','de;tr\n;X');
  await act('preview');
  await shot('14-error');
  await act('close');
  const tx=await page.evaluate(async()=>{
    const {openStore}=await import('./store.mjs');
    const a=await openStore(), b=await openStore();
    const {stats}=await a.load('b2');
    const v=stats.revision;
    const both=await Promise.allSettled([a.commit('b2',v,stats,[],{id:'qa'}),b.commit('b2',v,stats,[],{id:'qb'})]);
    const id=both[0].status==='fulfilled'?'qa':'qb';
    let aborted=false;
    try{await a.commit('b2',v+1,{...stats,goal:35},[{id:'bad'}],{id});}catch{aborted=true;}
    const r=await a.load('b2');
    a.close();b.close();
    return [both.filter(x=>x.status==='fulfilled').length,aborted,r.words.length,r.stats.goal,r.stats.revision===v+1];
  });
  assert.deepEqual(tx,[1,true,0,10,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS IndexedDB migration, concurrency, abort, offline cold tab, UI');
} catch(e) {
  console.error(errors);
  await page.screenshot({path:dir+'failure.png'}).catch(()=>{});
  throw e;
} finally {await browser.close();server.close();}
