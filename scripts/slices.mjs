import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
async function run(name,url,w,h,ys){
  const page = await b.newPage({viewport:{width:w,height:h}});
  await page.goto(url,{waitUntil:'networkidle'}); await page.waitForTimeout(800);
  const H = await page.evaluate(()=>document.documentElement.scrollHeight);
  for (const y of ys){ await page.evaluate(y=>window.scrollTo(0,y),y); await page.waitForTimeout(900); await page.screenshot({path:'/path/to/workdir/v/'+name+'-'+y+'.png'}); }
  console.log(name,'height',H); await page.close();
}
await run('hp','https://mybookstead.com/',390,844,[0,844,1700]);
await run('hd','https://mybookstead.com/',1280,800,[1500,2400,3300,4300,5300]);
await run('wl','https://mybookstead.com/waitlist/',1280,800,[0]);
await run('tp','https://mybookstead.com/templates/',1280,800,[0,800]);
await run('of','https://mybookstead.com/office/',1280,800,[0,800]);
await run('dp','https://mybookstead.com/demo/professional/',1280,800,[0,800]);
await b.close();
