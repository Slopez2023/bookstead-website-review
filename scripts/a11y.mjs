import { chromium } from 'playwright-core';
import fs from 'fs';
const axe = fs.readFileSync('node_modules/axe-core/axe.min.js','utf8');
const pages = Object.keys(JSON.parse(fs.readFileSync('/path/to/workdir/crawl.json','utf8')).pages);
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const res = {};
for (const lang of ['en','es']) for (const p of pages) {
  const ctx = await b.newContext({viewport:{width:1280,height:800}});
  const page = await ctx.newPage();
  await page.goto('https://mybookstead.com'+p,{waitUntil:'networkidle'});
  if(lang==='es'){ await page.getByRole('button',{name:/Español/}).first().click().catch(()=>{}); await page.waitForTimeout(500);}
  await page.waitForTimeout(600);
  await page.evaluate(axe);
  const r = await page.evaluate(()=>axe.run({runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}));
  const perf = await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];const lcp=performance.getEntriesByType('largest-contentful-paint').pop();return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),lcp:lcp?Math.round(lcp.startTime):null,kb:Math.round(performance.getEntriesByType('resource').reduce((s,e)=>s+(e.transferSize||0),0)/1024), lang:document.documentElement.lang, title:document.title, desc:document.querySelector('meta[name=description]')?.content?.slice(0,80), h1s:document.querySelectorAll('h1').length}});
  res[lang+':'+p] = {v:r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,sample:v.nodes[0].html.slice(0,140)})),perf};
  await ctx.close();
}
fs.writeFileSync('/path/to/workdir/a11y.json',JSON.stringify(res,null,1));
const agg={};for(const [k,v] of Object.entries(res))for(const x of v.v){agg[x.id]=agg[x.id]||{impact:x.impact,pages:[],sample:x.sample};agg[x.id].pages.push(k)}
for(const [id,a] of Object.entries(agg))console.log(id,a.impact,a.pages.length+' pages',a.pages.slice(0,4).join(', '),'\n   ',a.sample);
console.log('--- perf');for(const [k,v] of Object.entries(res))if(k.startsWith('en:'))console.log(k,JSON.stringify(v.perf));
await b.close();
