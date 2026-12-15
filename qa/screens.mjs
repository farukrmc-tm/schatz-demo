import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';

export const sizes=[[375,812],[390,844],[430,932],[768,1024],[820,1048],[1024,768]];
// Capture the same records, views and interactions on isolated profiles on every pass.
export async function screens(browser,base) {
  mkdirSync('qa-results/screens',{recursive:true});
  const capture=async([width,height])=>{
    const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'tr-TR',reducedMotion:'reduce'});
    const page=await ctx.newPage();
    page.setDefaultTimeout(6000);
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    const wait=s=>page.locator(s).first().waitFor();
    const tap=s=>page.locator(s).first().tap();
    const act=a=>tap('[data-a="'+a+'"]');
    const go=async hash=>{await page.goto(base+'#'+hash);await page.evaluate(()=>window.scrollTo(0,0));};
    const shot=async (view,selector)=>{
      await wait(selector);
      assert.equal(await page.locator('audio,video,[data-a=speak]').count(),0);
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all(Array.from(document.images,img=>img.decode()));
      });
      await page.screenshot({path:'qa-results/screens/'+view+'-'+width+'.png',animations:'disabled'});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),view+' '+width);
      if(await page.locator('.switcher').count()){
        const tab=await page.locator('.switcher a').last().boundingBox();
        assert.ok(tab.height<55,'Wrapped level label: '+view+' '+width);
      }
    };
    try {
      await go('study/a1');
      await shot('home','.hero');
      await act('all-topics');
      await page.locator('a[href="#topic/a1/u4"]').evaluate(el=>el.scrollIntoView({block:'start'}));
      await shot('units','.topic');
      await tap('a[href="#topic/a1/u1"]');
      await shot('sets','.set-row');
      await tap('a[href="#set/a1/u1/9"]');
      await shot('set','.mode');
      await act('settings');
      await shot('settings','#mode-setting');
      await act('close');
      for(const [mode,sel] of Object.entries({cards:'.flash-card',test:'.options',match:'.pair-board',race:'.field'})){
        await tap('.mode[data-id="'+mode+'"]');
        await shot(mode,sel);
        if(mode==='cards'){
          await act('flip');
          await shot('back','.flipped');
        }
        await act('exit');
        await wait('.mode');
      }
      await act('exercises');
      await tap('[data-a="drill"][data-id="article"]');
      await shot('article','#task');
      await act('unknown');
      await shot('answer','.article-result');
      await act('exit');
      await wait('.mode');
      for(let i=0;i<3;i++) await page.locator('.word-row [data-a="save"]').nth(i).tap();
      await go('words/a1');
      await shot('library','.word-row');
      await go('words/a1/saved');
      await shot('saved','.word-row');
      await act('word');
      await shot('detail','.detail');
      await act('close');
      await act('theme');
      await shot('dark','.word-row');
      await go('set/a1/u1/9');
      await shot('night-set','.mode');
      await tap('.mode[data-id="cards"]');
      await shot('night-cards','.flash-card');
      await act('flip');
      await shot('night-back','.flipped');
      await act('exit');
      await wait('.mode');
      await go('study/a1');
      await shot('night-home','.hero');
      await act('theme');
      await act('daily');
      await shot('daily','.planned');
      await act('flip');
      await shot('solution','.solution');
      await tap('[data-a="grade"][data-id="3"]');
      await wait('[data-a="undo"]');
      await act('exit');
      await go('progress/a1');
      await shot('progress','.history');
      await go('set/testdaf/4.1/6');
      await wait('.mode');
      await tap('.mode[data-id="cards"]');
      for(let n=0;n<6;n++) await act('next');
      await shot('compound','.flash-card strong');
      const long=page.locator('.flash-card .card-line');
      assert.match(await long.textContent(),/Staatsangehörigkeit/);
      assert.equal(await long.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
      assert.deepEqual(errors,[]);
      console.log('PASS screens',width,height);
    } finally {await ctx.close();}
  };
  for(let i=0;i<sizes.length;i+=2) await Promise.all(sizes.slice(i,i+2).map(capture));
}
