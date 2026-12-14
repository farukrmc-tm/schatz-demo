import assert from 'node:assert/strict';

export async function layout(browser,url,capture=true) {
  const ctx=await browser.newContext({locale:'tr-TR',hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const page=await ctx.newPage();
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const screens=[ [375,812],[390,844],[430,932],[768,1024],[820,1048],[1024,768] ];
  const shot=async(name,width)=>{
    await page.evaluate(()=>document.fonts.ready);
    if(capture) await page.screenshot({path:`qa-results/${name}-${width}.png`,animations:'disabled'});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' '+width);
  };
  try {
    for(const [width,height] of screens) {
      await page.setViewportSize({width,height});
      await page.goto(url+'#study/a1');
      await page.locator('.topics').waitFor();
      await shot('home',width);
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
      await page.locator('.set-row').first().tap();
      await page.locator('.word-row').first().waitFor();
      await shot('set',width);
    }
    assert.deepEqual(errors,[]);
  } finally {await ctx.close();}
}
