import {strict as assert} from 'node:assert';
import {layout} from './layout.mjs';
import {navigation} from './navigation.mjs';
import {articles} from './articles.mjs';
import {oneTap} from './one-tap.mjs';
import {webkit} from 'playwright';

// Only test the public preview, in a fresh, anonymous browser context.
const base='https://farukrmc-tm.github.io/schatz-demo/onizleme/';
const browser=await webkit.launch();
try {
  await articles(browser,base);
  await layout(browser,base,false);
  await navigation(browser,base);
  for(const [width,height] of [[820,1048],[390,844]]) {
    const context=await browser.newContext({
      viewport:{width,height},locale:'tr-TR',hasTouch:true,isMobile:true
    });
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.setDefaultTimeout(15000);
    const tap=a=>page.locator('[data-a="'+a+'"]').first().tap();
    const response=await page.goto(base+'#study/a1',{waitUntil:'domcontentloaded'});
    assert.equal(response.status(),200);
    await page.locator('.hero').waitFor();
    assert.equal(await page.locator('.switcher a[aria-current]').innerText(),'A1');
    assert.match(await page.locator('a[href="#topic/a1/u1"]').innerText(),/91 kelime/);
    assert.equal(await page.locator('audio,video,[data-a=speak]').count(),0);
    assert.equal(await page.locator('.hero .berlin .tram').count(),1);
    assert.equal(await page.locator('.hero button').count(),1);
    assert.equal(await page.locator('.mode').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await tap('daily');
    await tap('flip');
    assert.equal(await page.locator('.ratings button').count(),4);
    await page.locator('[data-a="grade"][data-id="3"]').tap();
    await page.locator('[data-a="undo"]').waitFor();
    await page.reload({waitUntil:'domcontentloaded'});
    await tap('daily');
    await page.locator('[data-a="undo"]').waitFor();
    assert.equal(await page.locator('.play-top strong').innerText(),'2 / 10');
    await tap('exit');
    await page.locator('.site').waitFor();
    await page.goto(base+'#set/a1/u2/1');
    await page.locator('.mode').first().waitFor();
    const first=await page.locator('.word-row strong').first().textContent();
    await tap('settings');
    await page.selectOption('#pref-classic','false');
    await page.selectOption('#mode-setting','test');
    await page.selectOption('#pref-classic','false');
    await page.selectOption('#mode-setting','match');
    await page.selectOption('#pref-classic','false');
    await tap('close');
    assert.equal((await page.locator('.mode[data-id="test"]').innerText()).trim(),'Test');
    for(const [mode,target] of Object.entries({cards:'.flash-card',test:'.options',match:'.tiles',race:'.field'})) {
      await page.locator('.mode[data-id="'+mode+'"]').tap();
      await page.locator(target).waitFor();
      assert.equal(await page.locator('.practice.classic,dialog[open]').count(),0);
      assert.equal(await page.locator('audio,video,[data-a=speak]').count(),0);
      if(mode==='cards') {
        assert.equal(await page.locator('.flash-card strong').textContent(),first);
        await tap('flip');
        await page.locator('.flash-card.flipped').waitFor();
        assert.equal(await page.locator('.ratings button').count(),4);
      }
      if(mode==='race') await page.locator('.countdown [role=timer]').waitFor();
      await tap('exit');
      await page.locator('.mode').first().waitFor();
    }
    console.log('PASS WebKit four-point cards, mixed test, timed pairs, race',width,height);
    await page.locator('a[href="#words/a1"]').first().tap();
    await page.locator('#search').waitFor();
    await page.locator('[data-a="upload"]').first().tap();
    await page.locator('#paste').waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS WebKit',browser.version(),width,height,'A1, kart, kayıt ve liste');
    await context.close();
  }
  // Reuse the small-phone touch and back-navigation checks against the deployed build.
  await oneTap(browser,base);
} finally {
  await browser.close();
}
