import { chromium } from 'playwright-core';
import fs from 'fs'; import { PNG } from 'pngjs';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const out=(k,v)=>console.log('### '+k+'\n'+(typeof v==='string'?v:JSON.stringify(v,null,1)));
let ctx = await b.newContext({viewport:{width:1280,height:800}}); let page = await ctx.newPage();
// --- SPA navigation: scroll reset, title, focus
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
await page.evaluate(()=>window.scrollTo(0,3000)); await page.waitForTimeout(300);
await page.getByRole('link',{name:'Security'}).first().click(); await page.waitForTimeout(900);
out('SPA nav home->Security', await page.evaluate(()=>({url:location.pathname,scrollY:Math.round(scrollY),title:document.title,focus:(document.activeElement.innerText||document.activeElement.tagName).slice(0,30),h1:document.querySelector('h1').innerText})));
await page.goBack(); await page.waitForTimeout(900);
out('Back button restores scroll?', await page.evaluate(()=>({url:location.pathname,scrollY:Math.round(scrollY)})));
// --- anchor offset under sticky header
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
await page.getByRole('link',{name:/See the plans/}).first().click(); await page.waitForTimeout(1200);
out('#plans anchor: heading top vs header bottom', await page.evaluate(()=>{const h=[...document.querySelectorAll('h2')].find(e=>/Choose how much/.test(e.innerText));return {headingTop:Math.round(h.getBoundingClientRect().top),headerBottom:Math.round(document.querySelector('header').getBoundingClientRect().bottom)}}));
// --- Florida mentions above the fold / on home
const home = await page.evaluate(()=>document.body.innerText);
out('Florida mentions on home', {count:(home.match(/Florida|\bFL\b|DFS/g)||[]).length, firstContext:(home.match(/.{40}(Florida|DFS).{40}/)||[''])[0]});
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
out('Does hero (first 900px of text) mention Florida/state?', await page.evaluate(()=>/Florida|\bFL\b/.test(document.querySelector('section')?.innerText||'')));
out('meta description / title mention Florida?', await page.evaluate(()=>[document.title,document.querySelector('meta[name=description]').content]));
// --- hero contrast: sample background behind hero paragraph with text hidden
async function heroContrast(w,h,label){
  const c = await b.newContext({viewport:{width:w,height:h}}); const p = await c.newPage();
  await p.goto('https://mybookstead.com/',{waitUntil:'networkidle'}); await p.waitForTimeout(1500);
  const info = await p.evaluate(()=>{const e=[...document.querySelectorAll('p')].find(e=>/keep the record of the permissions/.test(e.innerText));const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,color:getComputedStyle(e).color,fs:getComputedStyle(e).fontSize}});
  await p.addStyleTag({content:'h1,p,a,button,span{color:transparent!important;text-shadow:none!important}'});
  const vid = await p.evaluate(()=>{const v=document.querySelector('video'); if(v) v.pause(); return !!v});
  const buf = await p.screenshot({clip:{x:info.x,y:info.y,width:Math.min(info.w,w-info.x),height:info.h}});
  const png = PNG.sync.read(buf);
  const m=info.color.match(/[\d.]+/g).map(Number); const lum=(r,g,b)=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)};
  const Lt=lum(m[0],m[1],m[2]); let worst=99,sum=0,n=0;
  for(let i=0;i<png.data.length;i+=16){const L=lum(png.data[i],png.data[i+1],png.data[i+2]);const cr=(Math.max(Lt,L)+0.05)/(Math.min(Lt,L)+0.05);worst=Math.min(worst,cr);sum+=cr;n++}
  console.log('### HERO PARAGRAPH CONTRAST '+label+' text '+info.color+' '+info.fs+' video='+vid+' -> worst '+worst.toFixed(2)+':1 avg '+(sum/n).toFixed(2)+':1 (need 4.5)');
  await c.close();
}
await heroContrast(1280,800,'desktop'); await heroContrast(390,844,'phone');
await ctx.close();
// --- mobile menu
ctx = await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}); page = await ctx.newPage();
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
const burger = page.getByRole('button',{name:/menu/i}).first();
out('hamburger found', await burger.count());
await burger.click(); await page.waitForTimeout(500);
out('menu open: links visible + aria-expanded + CTA in menu?', await page.evaluate(()=>({expanded:document.querySelector('[aria-expanded]')?.getAttribute('aria-expanded'),links:[...document.querySelectorAll('nav a, [role=dialog] a')].filter(a=>a.getBoundingClientRect().height>0).map(a=>a.innerText.trim()),ctaVisible:[...document.querySelectorAll('a')].some(a=>/among the first/.test(a.innerText)&&a.getBoundingClientRect().top>100&&a.getBoundingClientRect().top<800)})));
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
out('Esc closes menu?', await page.evaluate(()=>document.querySelector('[aria-expanded]')?.getAttribute('aria-expanded')));
await page.screenshot({path:'/path/to/workdir/v/menu-open.png'});
await ctx.close();
// --- DEMO pages on phone: stacked banners
ctx = await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}); page = await ctx.newPage();
await page.goto('https://mybookstead.com/demo/professional/',{waitUntil:'networkidle'}); await page.waitForTimeout(600);
out('DEMO phone: pinned chrome heights', await page.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>['fixed','sticky'].includes(getComputedStyle(e).position)&&e.getBoundingClientRect().height>0).map(e=>({tag:e.tagName,h:Math.round(e.getBoundingClientRect().height),txt:(e.innerText||'').slice(0,50).replace(/\n/g,' ')}))));
await page.screenshot({path:'/path/to/workdir/v/demo-phone-0.png'});
await ctx.close();
// --- ES leftovers
ctx = await b.newContext({viewport:{width:1280,height:800}}); page = await ctx.newPage();
const pages=['/','/office/','/templates/','/security/','/founders/','/whats-new/','/waitlist/','/demo/professional/','/demo/essential/','/demo/card/'];
for(const p of pages){
  await page.goto('https://mybookstead.com'+p,{waitUntil:'networkidle'}); await page.waitForTimeout(400);
  const en = await page.evaluate(()=>document.body.innerText.split('\n').map(s=>s.trim()).filter(s=>s.length>3));
  await page.goto('https://mybookstead.com'+p+'?lang=es',{waitUntil:'networkidle'}); await page.waitForTimeout(500);
  const es = await page.evaluate(()=>({lang:document.documentElement.lang,lines:document.body.innerText.split('\n').map(s=>s.trim()).filter(s=>s.length>3)}));
  const enSet=new Set(en); const same=es.lines.filter(l=>enSet.has(l)&&/[a-z]{3,} [a-z]{3,}/i.test(l)&&!/^[\d\$\(\)@:{}\"\w\.\-\/]+$/.test(l));
  console.log('### ES '+p+' lang='+es.lang+' untranslated-looking lines: '+same.length+' -> '+JSON.stringify(same.slice(0,6)));
}
await b.close();
