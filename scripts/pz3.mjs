import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const page = await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
for (const tpl of ['essential','professional','card']) { const path={card:'/demo/card/',essential:'/demo/essential/',professional:'/demo/professional/'}[tpl];
 const fonts=[]; for(let f=1;f<=3;f++){ await page.goto('https://mybookstead.com'+path+'?palette=1&font='+f+'&hero=1',{waitUntil:'load'}); await page.waitForSelector('h1'); await page.waitForTimeout(400);
  fonts.push(await page.evaluate(()=>{const p=[...document.querySelectorAll('main p')].find(e=>e.getBoundingClientRect().height>0);return {h1:getComputedStyle(document.querySelector('h1')).fontFamily.split(',')[0],p:p?getComputedStyle(p).fontFamily.split(',')[0]:null}})); }
 console.log(tpl,'fonts (h1 / paragraph):',JSON.stringify(fonts));
 for(let h=1;h<=3;h++){ await page.goto('https://mybookstead.com'+path+'?palette=1&font=1&hero='+h,{waitUntil:'load'}); await page.waitForSelector('h1'); await page.waitForTimeout(500); await page.screenshot({path:'/path/to/workdir/evidence/palettes/'+tpl+'-hero'+h+'.png'}); }
}
await b.close();
