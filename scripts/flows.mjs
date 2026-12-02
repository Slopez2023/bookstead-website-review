import { chromium } from 'playwright-core';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const page = await b.newPage({viewport:{width:1280,height:900}});
const reqs=[]; page.on('request',r=>reqs.push(r.method()+' '+r.url()));
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
// 1. Compare calculator
for (const [n,v] of [['pay-page','20'],['pay-form','15'],['pay-crm','40'],['pay-appts','10'],['pay-policies','10']]) await page.locator('[name="'+n+'"],#'+n).first().fill(v).catch(e=>console.log('fill fail',n));
await page.getByLabel('Starter').first().check().catch(()=>{});
await page.waitForTimeout(500);
const cmp = await page.evaluate(()=>{const el=document.querySelector('#pay-page');const sec=el.closest('section')||document.body;return sec.innerText.slice(0,1500)});
console.log('--- COMPARE:\n'+cmp);
await page.getByLabel('Essential').first().check().catch(()=>{}); await page.waitForTimeout(400);
console.log('--- after Essential:', (await page.evaluate(()=>document.querySelector('#pay-page').closest('section').innerText)).split('\n').filter(l=>/result|price|total|publish|save|\$/i.test(l)).join(' | '));
// 2. commission calc
for (const [n,v] of [['calc-premium','1200'],['calc-agency','40'],['calc-own','80'],['calc-policies','5'],['calc-price','99']]) await page.locator('#'+n).fill(v);
await page.waitForTimeout(500);
console.log('--- COMMISSION:\n'+await page.evaluate(()=>document.querySelector('#calc-premium').closest('section').innerText.split('\n').filter(l=>/\$|result|more|year|month/i.test(l)).join('\n')));
// 3. waitlist validation (no valid submit)
await page.goto('https://mybookstead.com/waitlist/',{waitUntil:'networkidle'});
await page.fill('#wl-email','not-an-email');
await page.getByRole('button',{name:/among the first/}).last().click(); await page.waitForTimeout(700);
console.log('--- WAITLIST bad email:', await page.evaluate(()=>[...document.querySelectorAll('[role=alert],[aria-live],.error,[id*=error]')].map(e=>e.innerText).filter(Boolean).join(' | ')||'(no message found)'), '| validity:', await page.evaluate(()=>document.querySelector('#wl-email').validationMessage));
await page.fill('#wl-email','test@example.com');
await page.getByRole('button',{name:/among the first/}).last().click(); await page.waitForTimeout(700);
console.log('--- WAITLIST no consent:', await page.evaluate(()=>document.querySelector('main').innerText.split('\n').filter(l=>/agree|consent|check|accept|required|tick|box/i.test(l)).join(' | ')));
console.log('POST requests during waitlist test:', reqs.filter(r=>r.startsWith('POST')));
// 4. demo form validation + calculators
await page.goto('https://mybookstead.com/demo/professional/calculator/',{waitUntil:'networkidle'});
for (const [n,v] of [['calc-income','60000'],['calc-years','10'],['calc-mortgage','200000'],['calc-debts','10000'],['calc-education','50000'],['calc-final','15000'],['calc-savings','50000'],['calc-existing','100000']]) await page.locator('#'+n).fill(v);
await page.waitForTimeout(500);
const lc = await page.evaluate(()=>document.querySelector('#calc-income').closest('section').innerText);
console.log('--- LIFE CALC (expect 600000+200000+10000+50000+15000-50000-100000 = 725000):\n'+lc.split('\n').filter(l=>/\$|total|need|gap|shortfall/i.test(l)).join('\n'));
// 5. Spanish toggle check
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
await page.getByRole('button',{name:/Español/}).first().click(); await page.waitForTimeout(600);
const es = await page.evaluate(()=>({lang:document.documentElement.lang,title:document.title,h1:document.querySelector('h1').innerText,url:location.href,remainingEn:document.body.innerText.match(/\b(the|your|and|with|for|from)\b/gi)?.length}));
console.log('--- ES:',JSON.stringify(es));
console.log('ES reload keeps language?', await (async()=>{await page.reload({waitUntil:'networkidle'});return page.evaluate(()=>document.documentElement.lang+' | '+document.querySelector('h1').innerText.slice(0,40))})());
const hosts=[...new Set(reqs.map(r=>new URL(r.split(' ')[1]).host))]; console.log('hosts contacted:',hosts);
await b.close();
