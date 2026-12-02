import { chromium } from 'playwright-core';
import fs from 'fs';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const page = await b.newPage({viewport:{width:1280,height:800}});
for (const p of ['/','/founders/','/security/','/whats-new/','/templates/','/waitlist/privacy/']) {
  await page.goto('https://mybookstead.com'+p,{waitUntil:'networkidle'}); await page.waitForTimeout(500);
  const t = await page.evaluate(()=>document.querySelector('main')?.innerText||document.body.innerText);
  fs.writeFileSync('/path/to/workdir/text'+(p==='/'?'-home':p.replace(/\//g,'_'))+'.txt',t);
}
await b.close();
