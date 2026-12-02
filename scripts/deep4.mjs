import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const out=(k,v)=>console.log('### '+k+'\n'+(typeof v==='string'?v:JSON.stringify(v,null,1)));
let ctx = await b.newContext({viewport:{width:1280,height:900}}); let page = await ctx.newPage();
// ---- office demo
await page.goto('https://mybookstead.com/office/',{waitUntil:'networkidle'}); await page.waitForTimeout(500);
const tabs=['Pipeline','Documents','Indicators','Money']; 
for(const t of tabs){ await page.getByRole('button',{name:new RegExp('^'+t)}).first().click().catch(()=>console.log('click fail',t)); await page.waitForTimeout(350);
  out('OFFICE tab '+t, await page.evaluate(()=>{const m=document.querySelector('main');const el=[...document.querySelectorAll('[role=tabpanel],section')].find(e=>/danielrivera/.test(e.innerText)||false)||m;return el.innerText.split('\n').filter(l=>l.trim().length>3).slice(8,22).join(' | ').slice(0,420)}));
}
await page.getByRole('button',{name:/^Inbox/}).first().click(); await page.waitForTimeout(300);
await page.getByRole('button',{name:/Carmen R\./}).first().click().catch(()=>{}); await page.waitForTimeout(400);
out('OFFICE click a contact', await page.evaluate(()=>document.querySelector('main').innerText.split('\n').filter(l=>l.trim().length>3).slice(10,30).join(' | ').slice(0,500)));
for(const t of ['In an agency or IMO','Independent (WhatsApp & Excel)','Captive (single carrier)','Licensed on pause','Cost, chargebacks & call nerves']){ const el=page.getByRole('button',{name:t}).first(); if(await el.count()){await el.click(); await page.waitForTimeout(250); out('PERSONA '+t, await page.evaluate(()=>{const e=[...document.querySelectorAll('[aria-expanded=true],[aria-pressed=true],[aria-selected=true]')].pop();return (e?.closest('section')||document.querySelector('main')).innerText.split('\n').filter(l=>l.length>20).slice(-4).join(' | ').slice(0,400)}))} }
await ctx.close();
// ---- demo form + calendar + personalize (phone-sized flow on desktop)
ctx = await b.newContext({viewport:{width:1280,height:900}}); page = await ctx.newPage();
await page.goto('https://mybookstead.com/demo/professional/appointment/',{waitUntil:'networkidle'}); await page.waitForTimeout(500);
await page.getByRole('button',{name:/Thu, Dec 3/}).click(); await page.getByRole('button',{name:/10:00 AM/}).click(); await page.waitForTimeout(400);
out('DEMO calendar after picking slot', await page.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>e.children.length===0&&/demo|selected|confirm|book|request|not connected|Thu/i.test(e.innerText||'')&&e.getBoundingClientRect().height>0).map(e=>e.innerText.trim().slice(0,90)).slice(0,8)));
await page.fill('#'+await page.evaluate(()=>document.querySelector('input[type=text]:not([id^=calc])').id).catch(()=>'x'),'Test Person').catch(()=>{});
await page.getByRole('button',{name:/Send|Submit|Request|Book|Enviar|Solicitar/}).last().click().catch(e=>console.log('no submit btn found'));
await page.waitForTimeout(600);
out('DEMO form submit with empty required fields', await page.evaluate(()=>[...document.querySelectorAll('[role=alert],.error,[aria-invalid=true]')].map(e=>(e.innerText||e.id||e.name).slice(0,80)).slice(0,6)));
await page.getByRole('button',{name:'Personalize'}).first().click(); await page.waitForTimeout(500);
out('PERSONALIZE panel', await page.evaluate(()=>{const d=document.querySelector('[role=dialog],aside,[aria-label*=ersonal]');return d?d.innerText.split('\n').filter(Boolean).slice(0,25).join(' | '):'(no dialog found)'}));
await page.screenshot({path:'/path/to/workdir/v/personalize.png'});
await ctx.close();
// ---- Slow 4G phone load
ctx = await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}); page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await page.addInitScript(()=>{window.__m={};new PerformanceObserver(l=>{for(const e of l.getEntries()){if(e.entryType==='largest-contentful-paint')window.__m.lcp=Math.round(e.startTime);if(e.name==='first-contentful-paint')window.__m.fcp=Math.round(e.startTime)}}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.name==='first-contentful-paint')window.__m.fcp=Math.round(e.startTime)}).observe({type:'paint',buffered:true});window.__m.cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__m.cls+=e.value}).observe({type:'layout-shift',buffered:true})});
let bytes=0; page.on('response',async r=>{try{const l=+(r.headers()['content-length']||0);bytes+=l}catch{}});
const t0=Date.now(); await page.goto('https://mybookstead.com/',{waitUntil:'load'}); const tl=Date.now()-t0; await page.waitForTimeout(3000);
out('SLOW 4G PHONE (1.6 Mbps, 150 ms, 4x CPU)', Object.assign(await page.evaluate(()=>({...window.__m,cls:Math.round(window.__m.cls*1000)/1000})),{loadEventMs:tl,transferKB:Math.round(bytes/1024)}));
await ctx.close();
await b.close();
