import { chromium } from 'playwright-core';
import fs from 'fs';
const pages = Object.keys(JSON.parse(fs.readFileSync('/path/to/workdir/crawl.json','utf8')).pages);
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const res = {};
for (const p of pages) {
  const r = {widths:{}};
  for (const [name,w,h,mobile] of [['phone',390,844,true],['tablet',768,1024,false],['desktop',1280,800,false]]) {
    const ctx = await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile});
    const page = await ctx.newPage();
    const cons=[]; page.on('console',m=>{if(['error','warning'].includes(m.type()))cons.push(m.type()+': '+m.text())});
    await page.goto('https://mybookstead.com'+p,{waitUntil:'networkidle'}); await page.waitForTimeout(700);
    r.widths[name] = await page.evaluate(()=>{
      const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
      const hdr=document.querySelector('header'); const sticky=hdr&&getComputedStyle(hdr).position==='sticky'?Math.round(hdr.getBoundingClientRect().height):0;
      const inter=[...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab]')].filter(vis);
      const small=inter.filter(e=>{const r=e.getBoundingClientRect();return r.height<24||r.width<24});
      let f12=0,f13=0;document.querySelectorAll('body *').forEach(e=>{if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<12)f12++;else if(fs<13)f13++});
      return {scrollHeight:document.documentElement.scrollHeight,scrollWidth:document.documentElement.scrollWidth,stickyHeaderPx:sticky,interactive:inter.length,smallTargets:small.length,smallTargetSamples:small.slice(0,5).map(e=>((e.innerText||e.getAttribute('aria-label')||e.type||e.tagName).trim().slice(0,30))+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)),fontUnder12:f12,font12to13:f13};
    });
    if(name==='desktop'){
      r.console=cons;
      r.meta = await page.evaluate(()=>{const m=n=>document.querySelector(n)?.getAttribute('content')||null;return {title:document.title,titleLen:document.title.length,lang:document.documentElement.lang,description:m('meta[name=description]'),descLen:(m('meta[name=description]')||'').length,robots:m('meta[name=robots]'),themeColor:m('meta[name=theme-color]'),canonical:document.querySelector('link[rel=canonical]')?.href||null,hreflang:[...document.querySelectorAll('link[rel=alternate]')].map(l=>l.hreflang+' '+l.href),og:[...document.querySelectorAll('meta[property^="og:"]')].map(x=>x.getAttribute('property')),twitter:[...document.querySelectorAll('meta[name^="twitter:"]')].length,jsonld:document.querySelectorAll('script[type="application/ld+json"]').length,manifest:!!document.querySelector('link[rel=manifest]')}});
      r.headings = await page.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h=>h.getBoundingClientRect().height>0).map(h=>h.tagName.toLowerCase()+': '+h.innerText.replace(/\n/g,' ').trim().slice(0,70)));
      r.landmarks = await page.evaluate(()=>({header:document.querySelectorAll('header').length,nav:document.querySelectorAll('nav').length,main:document.querySelectorAll('main').length,footer:document.querySelectorAll('footer').length,aside:document.querySelectorAll('aside').length,section:document.querySelectorAll('section').length,skipLink:!!document.querySelector('a[href="#main"]'),mainHasId:!!document.querySelector('#main')}));
      r.links = await page.evaluate(()=>[...document.querySelectorAll('a[href]')].map(a=>({text:(a.innerText||a.getAttribute('aria-label')||'').trim().replace(/\n/g,' ').slice(0,60),href:a.getAttribute('href'),target:a.target||null,rel:a.rel||null})));
      r.forms = await page.evaluate(()=>[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].map(i=>({id:i.id||null,name:i.name||null,type:i.type,label:(i.labels?.[0]?.innerText||i.getAttribute('aria-label')||'').trim().slice(0,70),required:i.required,autocomplete:i.autocomplete||null,inputmode:i.inputMode||null,maxlength:i.maxLength>0?i.maxLength:null,describedby:i.getAttribute('aria-describedby'),visible:i.getBoundingClientRect().height>0})));
      r.images = await page.evaluate(()=>[...document.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),alt:i.alt,w:i.naturalWidth,h:i.naturalHeight,lazy:i.loading,width:i.getAttribute('width'),height:i.getAttribute('height')})));
      r.resources = await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>({name:e.name.replace('https://mybookstead.com',''),type:e.initiatorType,transferKB:Math.round(e.transferSize/102.4)/10,durationMs:Math.round(e.duration)})));
      r.nav = await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {ttfbMs:Math.round(n.responseStart),dclMs:Math.round(n.domContentLoadedEventEnd),loadMs:Math.round(n.loadEventEnd),protocol:n.nextHopProtocol,transferKB:Math.round(n.transferSize/102.4)/10}});
      // keyboard: stops before main content, skip link works
      const stops=[];for(let i=0;i<40;i++){await page.keyboard.press('Tab');const s=await page.evaluate(()=>{const e=document.activeElement;return {t:(e.innerText||e.getAttribute('aria-label')||e.tagName).trim().slice(0,30).replace(/\n/g,' '),inMain:!!e.closest('main'),vis:(()=>{const c=getComputedStyle(e);return c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0||c.boxShadow!=='none'})()}});stops.push(s);}
      r.keyboard={tabStopsBeforeMain:stops.findIndex(s=>s.inMain),firstMain:stops.find(s=>s.inMain)?.t||null,stopsWithoutVisibleFocus:stops.filter(s=>!s.vis).map(s=>s.t)};
    }
    await ctx.close();
  }
  res[p]=r; console.error('done',p);
}
fs.writeFileSync('/path/to/workdir/data/pages.json',JSON.stringify(res,null,1));
await b.close();
