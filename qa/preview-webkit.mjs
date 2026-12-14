import {strict as assert} from 'node:assert';
import {webkit} from 'playwright';

// Only test the public preview, in a fresh, anonymous browser context.
const base='https://farukrmc-tm.github.io/schatz-demo/onizleme/';
const browser=await webkit.launch();
try {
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
    assert.match(await page.locator('.heading').innerText(),/1\.241 kelime/);
    assert.equal(await page.locator('audio,video').count(),0);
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
    await page.locator('a[href="#words/a1"]').first().tap();
    await page.locator('#search').waitFor();
    await page.locator('[data-a="upload"]').first().tap();
    await page.locator('#paste').waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS WebKit',browser.version(),width,height,'A1, kart, kayıt ve liste');
    await context.close();
  }
} finally {
  await browser.close();
}
