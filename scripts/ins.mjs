import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const page = await b.newPage({viewport:{width:1280,height:900}});
for (const p of ['/demo/professional/aca/subsidies-and-dates/','/demo/professional/aca/','/demo/professional/life/term-vs-permanent/','/demo/essential/']) {
  await page.goto('https://mybookstead.com'+p,{waitUntil:'networkidle'}); await page.waitForTimeout(400);
  console.log('\n=========',p); console.log(await page.evaluate(()=>(document.querySelector('main')||document.body).innerText.split('\n').filter(l=>l.trim().length>25).slice(0,60).join('\n')));
}
await b.close();
