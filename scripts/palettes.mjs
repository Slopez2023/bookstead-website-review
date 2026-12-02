import { chromium } from 'playwright-core';
import fs from 'fs';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const page = await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
const out={};
for (const [tpl,path] of [['card','/demo/card/'],['essential','/demo/essential/'],['professional','/demo/professional/']]) {
  out[tpl]={palettes:[],fonts:[],heroes:[]};
  for(let p=1;p<=6;p++){ await page.goto('https://mybookstead.com'+path+'?palette='+p+'&font=1&hero=1',{waitUntil:'load'}); await page.waitForSelector('h1'); await page.waitForTimeout(500);
    out[tpl].palettes.push(await page.evaluate(()=>{const cs=getComputedStyle(document.querySelector('h1'));const bodyBg=getComputedStyle(document.body).backgroundColor;const a=document.querySelector('a[href^="#contact"],a[href*="appointment"],button');const btn=[...document.querySelectorAll('a,button')].find(e=>/Book|quote|Get a|Save contact|Call/i.test(e.innerText)&&e.getBoundingClientRect().height>0);return {h1Color:cs.color,bodyBg,btnBg:btn?getComputedStyle(btn).backgroundColor:null,btnText:btn?btn.innerText.trim().slice(0,20):null}}));
    await page.screenshot({path:'/path/to/workdir/evidence/palettes/'+tpl+'-palette'+p+'.png'}); }
  for(let f=1;f<=3;f++){ await page.goto('https://mybookstead.com'+path+'?palette=1&font='+f+'&hero=1',{waitUntil:'load'}); await page.waitForSelector('h1'); await page.waitForTimeout(400);
    out[tpl].fonts.push(await page.evaluate(()=>({h1:getComputedStyle(document.querySelector('h1')).fontFamily.slice(0,60),body:getComputedStyle(document.body).fontFamily.slice(0,60)}))); }
  for(let h=1;h<=3;h++){ await page.goto('https://mybookstead.com'+path+'?palette=1&font=1&hero='+h,{waitUntil:'load'}); await page.waitForSelector('h1'); await page.waitForTimeout(400);
    out[tpl].heroes.push(await page.evaluate(()=>({imgs:[...document.querySelectorAll('main img,section img')].filter(i=>i.getBoundingClientRect().height>40).length,h:document.documentElement.scrollHeight}))); }
}
fs.writeFileSync('/path/to/workdir/data/personalize-effects.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out.essential,null,0).slice(0,1400));
await b.close();
