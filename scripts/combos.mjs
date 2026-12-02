import { chromium } from 'playwright-core';
import fs from 'fs';
const axe = fs.readFileSync('/path/to/workdir/tools/node_modules/axe-core/axe.min.js','utf8');
const tpl = process.argv[2]; const path = {card:'/demo/card/',essential:'/demo/essential/',professional:'/demo/professional/'}[tpl];
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const ctx = await b.newContext({viewport:{width:1280,height:900}}); const page = await ctx.newPage();
// read option names
await page.goto('https://mybookstead.com'+path,{waitUntil:'networkidle'});
await page.getByRole('button',{name:'Personalize'}).first().click(); await page.waitForTimeout(400);
const names = await page.evaluate(()=>['pz-palette','pz-font','pz-hero'].map(n=>[...document.querySelectorAll('input[name='+n+']')].map(i=>(i.labels?.[0]?.innerText||i.closest('label')?.innerText||'').trim().replace(/\n/g,' '))));
const out={template:tpl,options:{palette:names[0],font:names[1],hero:names[2]},results:[]};
for(const w of [390,1280]){
  await page.setViewportSize({width:w,height:w===390?844:900});
  for(let p=1;p<=names[0].length;p++)for(let f=1;f<=names[1].length;f++)for(let h=1;h<=names[2].length;h++){
    await page.goto('https://mybookstead.com'+path+'?palette='+p+'&font='+f+'&hero='+h,{waitUntil:'load'});
    await page.waitForSelector('h1',{timeout:8000}).catch(()=>{}); await page.waitForTimeout(250);
    await page.evaluate(axe);
    const r = await page.evaluate(()=>axe.run({runOnly:['color-contrast']}));
    out.results.push({w,p,f,h,viol:r.violations.reduce((s,v)=>s+v.nodes.length,0),incomplete:r.incomplete.reduce((s,v)=>s+v.nodes.length,0),
      worst:r.violations.flatMap(v=>v.nodes).map(n=>({ratio:n.any[0]?.data?.contrastRatio,need:n.any[0]?.data?.expectedContrastRatio,fg:n.any[0]?.data?.fgColor,bg:n.any[0]?.data?.bgColor,sel:n.target.join(' ').slice(0,80),txt:(n.html||'').slice(0,60)})).sort((a,b)=>a.ratio-b.ratio).slice(0,3)});
  }
}
fs.writeFileSync('/path/to/workdir/data/contrast-combos-'+tpl+'.json',JSON.stringify(out));
const bad=out.results.filter(r=>r.viol>0);
console.log(tpl,'combos run:',out.results.length,'with violations:',bad.length);
await b.close();
