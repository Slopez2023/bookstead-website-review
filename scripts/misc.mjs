import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const page = await b.newPage({viewport:{width:1280,height:900}});
await page.goto('https://mybookstead.com/nope/',{waitUntil:'networkidle'}); await page.waitForTimeout(400);
console.log('404 page:', await page.evaluate(()=>document.title+' | '+document.body.innerText.slice(0,200).replace(/\n/g,' / ')));
await page.screenshot({path:'/path/to/workdir/shots/404.png'});
await page.goto('https://mybookstead.com/templates/',{waitUntil:'networkidle'});
console.log('img no alt:', await page.evaluate(()=>[...document.querySelectorAll('img')].filter(i=>!i.alt).map(i=>i.outerHTML.slice(0,200))));
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
console.log('og/canonical:', await page.evaluate(()=>[...document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"],link[rel=canonical]')].length));
// tap target sizes on phone
await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(400);
console.log('small tap targets on phone home:', await page.evaluate(()=>[...document.querySelectorAll('a,button,input,select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<24||r.width<24)&&!e.closest('.sr-only')}).map(e=>(e.innerText||e.getAttribute('aria-label')||e.type||e.tagName).slice(0,30)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)).slice(0,10)));
await b.close();
