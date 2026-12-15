import assert from 'node:assert/strict';

export async function navigation(browser,url,capture=false) {
  const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'tr-TR',hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const page=await ctx.newPage();
  page.setDefaultTimeout(8500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const wait=sel=>page.locator(sel).first().waitFor();
  const tap=sel=>page.locator(sel).first().tap();
  const top=()=>page.evaluate(()=>window.scrollY);
  const back=async native=>native?page.goBack():tap('.back');
  try {
    await page.goto(url+'#study/a1');
    await wait('.topic');
    await page.evaluate(()=>document.fonts.ready);
    await tap('[data-a="all-topics"]');
    const link=page.locator('.topic').nth(8);
    for(const native of [false,true]) {
      await link.evaluate(e=>e.scrollIntoView({block:'center'}));
      const y=await top(),hash=await link.getAttribute('href');
      assert.ok(y>0);
      await link.tap();
      await wait('.sets');
      assert.equal(new URL(page.url()).hash,hash);
      const set=page.locator('.set-row').nth(1);
      const setHash=await set.getAttribute('href');
      await set.tap();
      await wait('.mode');
      const rows=await page.locator('.word-row [data-a="save"]').evaluateAll(list=>list.map(b=>b.dataset.id));
      await tap('.extras summary');
      await tap('[data-id="write"]');
      await wait('.practice.drill');
      assert.ok(rows.includes(await page.locator('.practice [data-a="save"]').getAttribute('data-id')));
      if(native) await page.goBack();
      else await tap('[data-a="exit"]');
      await wait('.extras[open]');
      assert.equal(new URL(page.url()).hash,setHash);
      await back(native);
      await wait('.sets');
      assert.equal(new URL(page.url()).hash,hash);
      await back(native);
      await link.waitFor();
      assert.equal(new URL(page.url()).hash,'#study/a1');
      assert.equal(await top(),y);
      assert.equal(await page.locator('.topic').count(),12);
    }
    await page.goto(url+'#topic/a1/u1');
    await wait('.sets');
    await tap('.unit-nav .link');
    await wait('#results .word-row');
    assert.equal(await page.inputValue('#category'),'u1');
    assert.equal(await page.locator('.modes,[data-a="exercises"]').count(),0);
    await tap('#results .back');
    await wait('.sets');
    for(const [width,n] of [[320,1],[1280,4]]) {
      await page.setViewportSize({width,height:820});
      const count=await page.locator('.sets').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
      assert.equal(count,n);
    }
    await page.setViewportSize({width:375,height:812});
    await page.addStyleTag({content:'html{font-size:150%}'});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    if(capture) await page.screenshot({path:'qa-results/large-type.png'});
    assert.equal(await page.locator('.sets').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),1);
    assert.deepEqual(errors,[]);
    console.log('PASS native and in-app back, expanded topics, scroll, scoped drill, unit dictionary, narrow and wide layouts');
  } catch(error) {
    if(capture) await page.screenshot({path:'qa-results/navigation-error.png'});
    throw error;
  } finally {await ctx.close();}
}
