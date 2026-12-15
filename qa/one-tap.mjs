import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';

export async function oneTap(browser,url,record=false) {
  const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'tr-TR',isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  page.setDefaultTimeout(7000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const at=(mode)=>page.locator('.mode[data-id="'+mode+'"]');
  const quit=async()=>{
    await page.locator('[data-a="exit"]').first().tap();
    await at('cards').waitFor();
  };
  const go=async path=>{
    await page.goto(url+'#'+path);
    await at('cards').waitFor();
    await page.evaluate(()=>document.fonts.ready);
  };
  const stats=()=>page.evaluate(async()=>{
    const {openStore}=await import('./store.mjs');
    const db=await openStore();
    const {stats}=await db.load('a1');
    db.close();
    return stats;
  });
  const words=()=>page.locator('.word-row>button:first-child').evaluateAll(rows=>rows.map(r=>[r.querySelector('strong').textContent,r.querySelector(':scope > span').textContent]));
  const checkTest=async (rows,reverse=false)=>{
    const answers=await page.locator('.options button > span[lang]').allTextContents();
    assert.equal(new Set(answers).size,4);
    assert.ok(answers.every(a=>rows.some(r=>r[reverse?0:1]===a)));
    const prompt=await page.locator('.prompt strong').textContent();
    assert.ok(rows.some(r=>r[reverse?1:0]===prompt));
  };
  try {
    let cdp;
    if(record) {
      await page.goto(url+'#study/a1');
      await page.locator('.topics').waitFor();
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all([...document.images].map(i=>i.decode()));
      });
      mkdirSync('qa-results/frames',{recursive:true});
      cdp=await ctx.newCDPSession(page);
      cdp.on('Page.screencastFrame',async({data,metadata,sessionId})=>{
        writeFileSync('qa-results/frames/'+Math.round(metadata.timestamp*1000)+'.jpg',Buffer.from(data,'base64'));
        await cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
      });
      await cdp.send('Page.startScreencast',{format:'jpeg',quality:96});
      await page.waitForTimeout(1400);
      await page.locator('.topic').first().tap();
      await page.locator('.sets').waitFor();
      await page.waitForTimeout(1400);
      await page.locator('.set-row').first().tap();
      await at('cards').waitFor();
      await page.waitForTimeout(1200);
    } else await go('set/a1/u1/1');
    const before=await stats(),first=await words();
    for(const [id,target] of Object.entries({cards:'.flash-card',test:'.options',match:'.pair-board',race:'.field'})) {
      await at(id).tap();
      await page.locator(target).waitFor();
      assert.equal(await page.locator('dialog[open]').count(),0);
      assert.equal(await page.evaluate(()=>scrollY),0);
      assert.doesNotMatch(await page.locator('.play-top').innerText(),/Set 1|Ünite 1/);
      if(id==='cards') {
        assert.equal(await page.locator('.flash-card strong').textContent(),first[0][0]);
        assert.equal(await page.locator('.card-surface').evaluate(el=>getComputedStyle(el).animationName),'turn');
      }
      if(id==='test') await checkTest(first);
      if(id==='match') {
        assert.equal(await page.locator('.pair-column').count(),2);
        for(const t of await page.locator('.tile').allTextContents()) assert.ok(first.flat().includes(t));
      }
      if(id==='race') for(const t of await page.locator('.options button > span[lang]').allTextContents()) assert.ok(first.flat().includes(t));
      if(record) {
        await page.waitForTimeout(id==='race'?2500:1500);
        await page.screenshot({path:'qa-results/round-'+id+'.png'});
        if(id==='cards') {
          await page.locator('.flash-card').tap();
          await page.waitForTimeout(1050);
        }
      }
      await quit();
      assert.deepEqual(await words(),first);
      if(record) await page.waitForTimeout(850);
    }
    if(record) {
      await page.locator('.back').first().tap();
      await page.locator('.sets').waitFor();
      await page.waitForTimeout(900);
      await page.locator('.back').first().tap();
      await page.locator('.topics').waitFor();
      await page.waitForTimeout(850);
      await cdp.send('Page.stopScreencast');
      await go('set/a1/u1/1');
    }
    assert.deepEqual(await stats(),before);
    await page.setViewportSize({width:320,height:568});
    // Resizing a live page in WebKit preserves the viewport centre and can move
    // the whole button above the screen. Start the small-phone case at its URL.
    await page.goto('about:blank');
    await go('set/a1/u1/1');
    assert.equal(await page.evaluate(()=>scrollY),0);
    await page.evaluate(()=>{
      window.touchLog=[];
      for(const type of ['click','touchstart']) document.addEventListener(type,e=>{
        const el=e.target.closest('[data-a]');
        window.touchLog.push([type,el?.dataset.a,el?.dataset.id,scrollY,e.timeStamp]);
      },true);
    });
    for(const [id,target] of Object.entries({cards:'.flash-card',test:'.options',match:'.pair-board',race:'.options'})) {
      // WebKit recalculates the visual viewport after resizing and back navigation.
      await page.waitForFunction(()=>innerWidth===320);
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})));
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      });
      const box=await at(id).boundingBox();
      const hit=await page.evaluate(({x,y,width,height})=>document.elementFromPoint(x+width/2,y+height/2)?.closest('.mode')?.dataset.id,box);
      assert.equal(hit,id,JSON.stringify(box));
      assert.ok(box.y+box.height<=510,id+' not visible '+JSON.stringify(box));
      const tap=()=>page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
      await tap();await tap();
      await page.locator(target).waitFor();
      const rect=await page.locator(target).boundingBox();
      assert.ok(rect.y+rect.height<=568,id+' clipped '+JSON.stringify(rect));
      await page.goBack();
      await at('test').waitFor();
    }
    assert.deepEqual(await stats(),before);
    // Tap the visible button at the current offset, without locator auto-scrolling.
    await page.evaluate(async()=>{
      await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})));
      scrollTo(0,90);
    });
    await page.waitForFunction(()=>scrollY===90);
    const box=await at('test').boundingBox();
    assert.ok(box.y>0 && box.y+box.height<500);
    await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    await page.locator('.options').waitFor();
    await quit();
    assert.equal(await page.evaluate(()=>scrollY),90);
    await page.locator('[data-a="settings"]').tap();
    await page.selectOption('#mode-setting','test');
    await page.selectOption('#pref-reverse','true');
    await page.locator('[data-a="close"]').tap();
    await page.reload();
    await go('set/a1/u1/2');
    const second=await words();
    assert.notDeepEqual(second,first);
    await at('test').tap();
    await checkTest(second,true);
    await quit();
    await page.locator('.back').first().tap();
    await page.locator('.sets').waitFor();
    assert.equal(await at('cards').count(),0);
    assert.deepEqual(await stats(),before);
    assert.deepEqual(errors,[]);
    console.log('PASS one tap, local choices, scroll, browser back, double tap, reload, unchanged stats',browser.version());
  } catch(e) {
    if(record) await page.screenshot({path:'qa-results/one-tap-failure.png'});
    console.log(errors,await page.evaluate(()=>JSON.stringify({width:innerWidth,y:scrollY,events:window.touchLog,screen:document.querySelector('main')?.className})));
    throw e;
  } finally {await ctx.close();}
}
