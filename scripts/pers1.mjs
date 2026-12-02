import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const page = await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
await page.goto('https://mybookstead.com/demo/essential/',{waitUntil:'networkidle'});
console.log('start url', page.url());
await page.getByRole('button',{name:'Personalize'}).first().click(); await page.waitForTimeout(500);
const info = await page.evaluate(()=>{const d=document.querySelector('[role=dialog]')||document.querySelector('aside');return d?[...d.querySelectorAll('button,[role=radio],input')].map(e=>({tag:e.tagName,role:e.getAttribute('role'),text:(e.innerText||e.getAttribute('aria-label')||e.value||'').trim().slice(0,45),checked:e.getAttribute('aria-checked')||e.getAttribute('aria-pressed')||e.checked,name:e.name||null})):'no dialog'});
console.log(JSON.stringify(info,null,0));
const opts = page.getByRole('radio'); console.log('radios', await opts.count());
const btns = await page.evaluate(()=>[...document.querySelectorAll('[role=dialog] button')].map(b=>b.innerText.trim().slice(0,30)));
console.log(btns.join(' | '));
// click second colour
await page.getByRole('button',{name:/Forest and brass/}).first().click().catch(async()=>{ await page.getByText('Forest and brass').first().click()}); await page.waitForTimeout(500);
console.log('after color url', page.url());
await page.getByText('Fraunces + Source Sans').first().click(); await page.waitForTimeout(300); console.log('after font url', page.url());
await page.getByText('Text and color only').first().click(); await page.waitForTimeout(300); console.log('after cover url', page.url());
await b.close();
