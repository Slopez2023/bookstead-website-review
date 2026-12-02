import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const page = await b.newPage({viewport:{width:1280,height:800}});
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
await page.waitForTimeout(1000);
await page.screenshot({path:'/path/to/workdir/shots/h-0.png'});
const h = await page.evaluate(()=>document.documentElement.scrollHeight);
console.log('height',h);
for (const y of [700,1100,1500]) { await page.evaluate(y=>window.scrollTo(0,y),y); await page.waitForTimeout(1200); await page.screenshot({path:'/path/to/workdir/shots/h-'+y+'.png'}); }
// find big empty vertical gaps between consecutive visible elements
const gaps = await page.evaluate(()=>{const els=[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().height>0&&e.innerText&&e.innerText.trim().length>0&&e.children.length===0).map(e=>{const r=e.getBoundingClientRect();return {t:e.innerText.trim().slice(0,40),top:r.top+scrollY,bot:r.bottom+scrollY,op:getComputedStyle(e).opacity}}).sort((a,b)=>a.top-b.top);const out=[];for(let i=1;i<els.length;i++){const g=els[i].top-els[i-1].bot;if(g>150)out.push({gap:Math.round(g),after:els[i-1].t,before:els[i].t})}return out});
console.log(JSON.stringify(gaps,null,1));
await b.close();
