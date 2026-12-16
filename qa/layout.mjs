import assert from 'node:assert/strict';

export async function layout(browser,url,capture=true) {
  const ctx=await browser.newContext({locale:'tr-TR',hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const page=await ctx.newPage();
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const screens=[ [375,812],[390,844],[430,932],[768,1024],[820,1048],[1024,768] ];
  const shot=async(name,width)=>{
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(i=>i.decode()));
    });
    assert.ok(await page.evaluate(()=>document.fonts.check('600 16px DM','Äöüß ẞ · Çalış Ğ İ')));
    if(capture) await page.screenshot({path:`qa-results/${name}-${width}.png`,animations:'disabled'});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' '+width);
  };
  try {
    for(const [width,height] of screens) {
      await page.setViewportSize({width,height});
      await page.goto(url+'#study/a1');
      await page.locator('.topics').waitFor();
      await shot('home',width);
      assert.equal(await page.locator('.berlin[aria-hidden=true]').count(),1);
      assert.equal(await page.locator('.topic-art').count(),await page.locator('.topic').count());
      assert.equal(await page.locator('.topic-meter').count(),0);
      assert.equal(await page.locator('.hero button').count(),1);
      assert.equal(await page.locator('.hero button').evaluate(el=>{
        const box=el.getBoundingClientRect(), panel=el.parentElement.getBoundingClientRect();
        return box.width>=44 && box.height>=44 && box.bottom<=panel.bottom;
      }),true);
      const practiceUI='.modes,.mode-title,[data-a="setup"],[data-a="settings"],[data-a="exercises"],[data-a="resume"]';
      assert.equal(await page.locator(practiceUI).count(),0);
      await page.locator('a[href="#topic/a1/u1"]').tap();
      await page.locator('.sets').waitFor();
      await shot('unit',width);
      const cards=await page.locator('.set-row').evaluateAll(nodes=>nodes.map(n=>{
        const {x,y,width,height}=n.getBoundingClientRect();
        return [x,y,width,height];
      }));
      assert.equal(cards.length,9);
      const cols=new Set(cards.map(c=>c[0])).size,rows=new Set(cards.map(c=>c[1])).size;
      console.log('layout',width,cols,rows,cards[0],cards.at(-1));
      assert.equal(await page.locator(practiceUI).count(),0);
      assert.equal(cols,width<600?2:3);
      assert.equal(rows,width<600?5:3);
      assert.ok(cards.every(c=>c[3]>=76 && c[3]<=90));
      assert.ok(cards[0][0]>=16 && cards[0][0]<=20);
      assert.equal(await page.locator('.preview').count(),0);
      await page.locator('.set-row').first().tap();
      await page.locator('.word-row').first().waitFor();
      await shot('set',width);
      assert.equal(await page.locator('.mode').count(),4);
      const modeRows=await page.locator('.mode').evaluateAll(items=>
        new Set(items.map(button=>button.offsetTop)).size);
      assert.equal(modeRows,width>=768?1:2);
      assert.equal(await page.locator('.mode-title,.mode:not(:disabled) small').count(),0);
      assert.deepEqual((await page.locator('.mode').allTextContents()).map(t=>t.trim()),['Kartlar','Test','İkili eşleştirme','Kelime yarışı']);
      assert.equal((await page.locator('#main').innerText()).match(/Set 1\b/g)?.length,1);
      assert.equal(await page.locator('.extras').count(),1);
      assert.equal(await page.locator('[data-a="settings"]').count(),1);
    }
    if(capture) {
      await page.setViewportSize({width:390,height:844});
      await page.goto(url+'#topic/a1/u1');
      await page.locator('.sets').waitFor();
      // Isolated browser profile, without any real user records.
      await page.evaluate(async()=>{
        const {openStore}=await import('./store.mjs');
        const {buildCourse,keyFor}=await import('./model.mjs');
        const db=await openStore();
        const {stats}=await db.load('a1');
        const words=buildCourse('a1').topics[0].words;
        for(const w of words.slice(0,16)) stats.learned[keyFor(w,'de')]=true;
        await db.commit('a1',stats.revision,stats);
        db.close();
      });
      await page.reload();
      await page.locator('.set-row.complete').waitFor();
      assert.equal(await page.locator('.set-row.complete').count(),1);
      assert.equal(await page.locator('.set-row.started').count(),1);
      assert.equal(await page.locator('.set-row.new').count(),7);
      assert.equal(await page.locator('.started .track').getAttribute('aria-valuenow'),'60');
      assert.equal(await page.locator('.unit-title .track').getAttribute('aria-valuenow'),'18');
      await shot('states',390);
      await page.setViewportSize({width:820,height:1048});
      await shot('states',820);
      await page.locator('[data-a="theme"]').tap();
      await page.setViewportSize({width:820,height:1048});
      await shot('dark',820);
      await page.goto(url+'#study/a1');
      await page.locator('.hero').waitFor();
      await shot('dark-home',820);
      assert.equal(await page.locator('.topic-meter').count(),1);
      assert.equal((await page.locator('.topic-meter').innerText()).trim(),'%18');
      await page.setViewportSize({width:320,height:568});
      await shot('small-home',320);
      const firstTopic=await page.locator('.topic h3').first().boundingBox();
      const nav=await page.locator('.navigation').boundingBox();
      assert.ok(firstTopic.y+firstTopic.height<=nav.y,'First unit should be visible at 320 × 568');
      await page.setViewportSize({width:375,height:812});
      const large=await page.addStyleTag({content:'html{font-size:150%}'});
      await shot('zoom-home',375);
      await large.evaluate(el=>el.remove());
      await page.locator('[data-a="theme"]').tap();
      await page.setViewportSize({width:390,height:844});
      await page.locator('[data-a="goal"]').tap();
      await page.locator('[data-a="general"]').tap();
      await page.selectOption('#style','dark');
      await page.reload();
      await page.locator('.hero').waitFor();
      assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
      assert.equal(await page.locator('.set-row').count(),0);
      await page.goto(url+'#topic/a1/u1');
      await page.locator('.set-row.complete').waitFor();
      assert.equal(await page.locator('.started .track').getAttribute('aria-valuenow'),'60');
      console.log('PASS layout, theme reload, learned counts and progress preserved');
    }
    assert.deepEqual(errors,[]);
  } finally {await ctx.close();}
}
