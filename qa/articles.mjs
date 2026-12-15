import assert from 'node:assert/strict';

export async function articles(browser,base) {
  const ctx=await browser.newContext({viewport:{width:375,height:812},locale:'tr-TR',isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  try {
    const page=await ctx.newPage();
    page.setDefaultTimeout(11000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const tap=selector=>page.locator(selector).first().tap();
    const action=name=>tap('[data-a="'+name+'"]');
    const color=loc=>loc.evaluate(el=>getComputedStyle(el).color);
    const silent=async()=>assert.equal(await page.locator('audio,video,[data-a="speak"]').count(),0);
    await page.goto(base+'#set/a1/u1/9');
    await page.locator('.modes').waitFor();
    assert.deepEqual(await page.locator('.mode').allInnerTexts().then(rows=>rows.map(s=>s.trim())),['Kartlar','Test','İkili eşleştirme','Kelime yarışı']);
    assert.equal((await page.locator('main').innerText()).match(/Set 9\b/g)?.length,1);
    const palettes=[
      {der:'rgb(29, 78, 216)',die:'rgb(185, 28, 28)',das:'rgb(4, 120, 87)',ink:'rgb(32, 35, 50)'},
      {der:'rgb(147, 197, 253)',die:'rgb(252, 165, 165)',das:'rgb(110, 231, 183)',ink:'rgb(242, 243, 247)'}
    ];
    for(const palette of palettes){
      for(const a of ['der','die','das']){
        const tag=page.locator('.word-row strong > .article.'+a).first();
        assert.equal(await tag.textContent(),a);
        assert.equal(await color(tag),palette[a]);
        assert.equal(await color(tag.locator('..')),palette.ink);
      }
      await action('theme');
    }
    const terms=await page.locator('.word-row strong').allTextContents();
    await tap('.mode[data-id=cards]');
    assert.equal(await color(page.locator('.flash-card .article')),palettes[0].die);
    assert.ok(await page.locator('.flash-card .plural').isVisible());
    assert.equal(await page.locator('.classic-ratings button').count(),3);
    const face=page.locator('.flash-card strong');
    await page.evaluate(()=>document.fonts.ready);
    assert.ok(await face.evaluate(el=>getComputedStyle(el).fontFamily.includes('Grandstander') &&
      document.fonts.check('700 32px Grandstander','die Person') && getComputedStyle(el).backgroundImage.includes('linear-gradient')));
    assert.equal(await page.locator('.card-surface').evaluate(el=>getComputedStyle(el).animationName),'none');
    await silent();
    await tap('.flash-card');
    assert.equal(await face.innerText(),'kişi');
    assert.equal(await page.locator('.flash-card .article').count(),0);
    await tap('.flash-card');
    assert.equal(await face.innerText(),terms[0]);
    await action('grade');
    assert.equal(await face.innerText(),terms[1]);
    await action('exit');
    await action('word');
    await page.locator('.detail').waitFor();
    await silent();
    await action('close');
    await action('exercises');
    await tap('[data-a=drill][data-id=article]');
    for(let i=0;i<2;i++){
      await page.locator('[data-a=unknown]').waitFor();
      const stem=await page.locator('.recall h2').innerText();
      const key=terms.find(t=>t.slice(4).split(',')[0]===stem)?.slice(0,3);
      assert.ok(palettes[0][key],stem);
      assert.equal(await page.locator('.practice .article,.practice [data-a=speak],.recall [aria-label]').count(),0);
      assert.equal(await color(page.locator('.recall h2')),palettes[0].ink);
      const colors=await page.locator('#task [data-a=check]').evaluateAll(els=>els.map(el=>getComputedStyle(el).color));
      assert.equal(new Set(colors).size,1);
      if(!i) await action('unknown');
      else await tap('[data-a=check][data-id='+key+']');
      assert.equal(await color(page.locator('.recall h2 .article')),palettes[0][key]);
      assert.equal(await page.locator('.recall h2').innerText(),key+' '+stem);
      if(!i) await action('next');
    }
    await silent();
    assert.deepEqual(errors,[]);
    console.log('PASS rendered light/dark article colors, neutral quiz, silent two-sided cards, reduced motion');
  } finally {await ctx.close();}
}
