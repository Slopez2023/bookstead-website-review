import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const out=(k,v)=>console.log('### '+k+'\n'+(typeof v==='string'?v:JSON.stringify(v,null,1)));
// ---------- PHONE: sticky chrome, tap sizes, fonts, calculator layout
let ctx = await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
let page = await ctx.newPage();
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'}); await page.waitForTimeout(800);
out('PHONE sticky/fixed elements', await page.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>['fixed','sticky'].includes(getComputedStyle(e).position)&&e.getBoundingClientRect().height>0).map(e=>({tag:e.tagName,cls:(e.className+'').slice(0,40),pos:getComputedStyle(e).position,top:Math.round(e.getBoundingClientRect().top),h:Math.round(e.getBoundingClientRect().height),txt:(e.innerText||'').slice(0,40).replace(/\n/g,' ')}))));
out('PHONE total pinned header height', await page.evaluate(()=>{const h=document.querySelector('header');return Math.round(h.getBoundingClientRect().bottom)}));
out('PHONE tiny fonts (<13px) count & samples', await page.evaluate(()=>{const m={};document.querySelectorAll('body *').forEach(e=>{if(!e.childNodes.length)return;const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)return;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<13){const k=fs+'px';m[k]=m[k]||{n:0,s:[]};m[k].n++;if(m[k].s.length<3)m[k].s.push(e.innerText.trim().slice(0,40))}});return m}));
out('PHONE inputs: inputmode/autocomplete/type', await page.evaluate(()=>[...document.querySelectorAll('input,select,textarea')].map(i=>({id:i.id||i.name,type:i.type,inputmode:i.inputMode||null,ac:i.autocomplete||null,fs:getComputedStyle(i).fontSize})).slice(0,14)));
// calculator: where is the result relative to inputs on phone
out('PHONE compare-calculator order (top positions)', await page.evaluate(()=>{const q=s=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top+scrollY):null};return {firstInput:q('#pay-page'),lastInput:q('#pay-policies'),planRadios:q('[name=pay-plan]'),resultText:(()=>{const e=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&/Choose a plan and fill|What you pay today/.test(e.innerText||''));return e?Math.round(e.getBoundingClientRect().top+scrollY):null})()}}));
await ctx.close();
// ---------- HOMEPAGE hero video / motion
ctx = await b.newContext({viewport:{width:1280,height:800}});
page = await ctx.newPage();
const res=[]; page.on('response',async r=>{const h=r.headers();res.push({u:r.url().replace('https://mybookstead.com',''),t:h['content-type'],len:+(h['content-length']||0)})});
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'}); await page.waitForTimeout(1500);
out('HOME video/media elements', await page.evaluate(()=>[...document.querySelectorAll('video')].map(v=>({src:v.currentSrc||v.src,autoplay:v.autoplay,muted:v.muted,loop:v.loop,preload:v.preload,poster:v.poster,paused:v.paused,sources:[...v.querySelectorAll('source')].map(s=>s.src+' '+s.type)}))));
out('HOME biggest resources (KB)', res.sort((a,b)=>b.len-a.len).slice(0,8).map(r=>r.u+' '+Math.round(r.len/1024)));
const lh = await page.evaluate(()=>performance.getEntriesByType('resource').sort((a,b)=>b.transferSize-a.transferSize).slice(0,6).map(e=>e.name.replace('https://mybookstead.com','')+' '+Math.round(e.transferSize/1024)+'KB'));
out('HOME biggest transfers', lh);
await ctx.close();
ctx = await b.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
page = await ctx.newPage(); await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'}); await page.waitForTimeout(1500);
out('REDUCED MOTION: video paused? animations running?', await page.evaluate(()=>({videoPaused:[...document.querySelectorAll('video')].map(v=>v.paused),anims:document.getAnimations().filter(a=>a.playState==='running').length,h1:document.querySelector('h1').innerText.replace(/\n/g,' ')})));
await ctx.close();
// ---------- KEYBOARD
ctx = await b.newContext({viewport:{width:1280,height:800}}); page = await ctx.newPage();
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
const stops=[]; for(let i=0;i<14;i++){await page.keyboard.press('Tab'); stops.push(await page.evaluate(()=>{const e=document.activeElement;const cs=getComputedStyle(e);return (e.innerText||e.getAttribute('aria-label')||e.tagName).trim().slice(0,28).replace(/\n/g,' ')+' | outline:'+cs.outlineStyle+' '+cs.outlineWidth+' | shadow:'+(cs.boxShadow==='none'?'none':'yes')}))}
out('KEYBOARD first 14 tab stops', stops);
await ctx.close();
await b.close();
