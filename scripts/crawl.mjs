import { chromium } from 'playwright-core';
const out = process.argv[2];
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const sizes = {phone:[390,844], tablet:[768,1024], desktop:[1280,800]};
const seen = new Map(); const queue=['/']; const log=[];
const ctx = await b.newContext({viewport:{width:1280,height:800}});
const page = await ctx.newPage();
const errs=[]; page.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.type()+': '+m.text())});
page.on('requestfailed',r=>errs.push('reqfail: '+r.url()));
page.on('response',r=>{if(r.status()>=400)errs.push('http'+r.status()+': '+r.url())});
while(queue.length && seen.size<25){
  const p=queue.shift(); if(seen.has(p))continue;
  const resp=await page.goto('https://mybookstead.com'+p,{waitUntil:'networkidle'}).catch(e=>null);
  await page.waitForTimeout(800);
  const info=await page.evaluate(()=>({title:document.title,h1:[...document.querySelectorAll('h1')].map(e=>e.innerText),
    links:[...document.querySelectorAll('a[href]')].map(a=>({t:a.innerText.trim().slice(0,60),h:a.getAttribute('href')})),
    buttons:[...document.querySelectorAll('button')].map(b=>b.innerText.trim().slice(0,60)),
    forms:document.querySelectorAll('form').length, inputs:[...document.querySelectorAll('input,textarea,select')].map(i=>({n:i.name||i.id,t:i.type,l:i.labels?.[0]?.innerText||i.getAttribute('aria-label')||''})),
    imgsNoAlt:[...document.querySelectorAll('img')].filter(i=>!i.alt).length, text:document.body.innerText.slice(0,6000),
    sw:document.documentElement.scrollWidth}));
  seen.set(p,info);
  const name=(p==='/'?'home':p.replace(/[^a-z0-9]+/gi,'_'));
  for(const [k,[w,h]] of Object.entries(sizes)){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(300);
    await page.screenshot({path:`${out}/shots/${name}-${k}.png`,fullPage:true});
    const sw=await page.evaluate(()=>document.documentElement.scrollWidth); if(sw>w)log.push(`H-SCROLL ${p} @${w}: scrollWidth ${sw}`)}
  await page.setViewportSize({width:1280,height:800});
  for(const l of info.links){ if(l.h.startsWith('/')&&!l.h.startsWith('//')){const q=l.h.split('#')[0]; if(q&&!seen.has(q)&&!queue.includes(q))queue.push(q)} }
}
console.log(JSON.stringify({pages:Object.fromEntries(seen),errs:[...new Set(errs)],log},null,1));
await b.close();
