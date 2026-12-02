import { chromium } from 'playwright-core';
import fs from 'fs';
const b = await chromium.launch({executablePath:'/path/to/chrome-headless-shell'});
const ctx = await b.newContext({viewport:{width:1280,height:1000}}); const page = await ctx.newPage();
const out={commission:[],compare:[],life:[],waitlist:{},storage:{}};

const secLines=async(id)=>page.evaluate(id=>{const sec=document.getElementById(id).closest('section');return sec.innerText.split('\n').map(x=>x.trim()).filter(Boolean)},id);
const diff=(now,base)=>{const b=new Set(base);return now.filter(l=>!b.has(l)).slice(0,8)};
const BAD=/NaN|Infinity|undefined|null|\[object/;
// ---------- commission calculator
await page.goto('https://mybookstead.com/',{waitUntil:'networkidle'});
let base1=await secLines('calc-premium');
const ids=['calc-premium','calc-agency','calc-own','calc-policies','calc-price'];
const cases=[
 ['baseline',['1200','40','80','5','99']],
 ['own commission lower than agency',['1200','80','40','5','99']],
 ['equal levels',['1200','50','50','5','99']],
 ['plan price larger than gain',['1200','40','42','1','500']],
 ['zero policies',['1200','40','80','0','99']],
 ['zero price',['1200','40','80','5','0']],
 ['zero agency %',['1200','0','80','5','99']],
 ['one field blank (price)',['1200','40','80','5','']],
 ['percent over 100',['1200','40','150','5','99']],
 ['percent 100 both',['1200','100','100','5','99']],
 ['negative premium',['-1200','40','80','5','99']],
 ['negative percent',['1200','-40','80','5','99']],
 ['letters',['abc','40','80','5','99']],
 ['thousands comma',['1,200','40','80','5','99']],
 ['european format 1.200,50',['1.200,50','40','80','5','99']],
 ['decimals',['1200.50','40.5','80.25','5','99.99']],
 ['spaces and dollar sign',[' $1200 ','40','80','5','99']],
 ['huge numbers',['999999999999','40','80','999999','99']],
 ['very long string',['1'.repeat(40),'40','80','5','99']],
 ['fractional policies',['1200','40','80','2.5','99']],
 ['scientific notation',['1e3','40','80','5','99']],
];
for(const [name,vals] of cases){
  for(let i=0;i<5;i++){ await page.locator('#'+ids[i]).fill(vals[i]); }
  await page.waitForTimeout(250);
  const r = diff(await secLines('calc-premium'),base1);
  const shown = await page.evaluate(ids=>ids.map(i=>document.getElementById(i).value),ids);
  out.commission.push({name,input:vals,fieldsAfter:shown,result:r,hasBadText:BAD.test(r.join(' '))});
}
// ---------- compare calculator
const pids=['pay-page','pay-form','pay-crm','pay-appts','pay-policies'];
const pcases=[
 ['all five, Starter',['20','15','40','10','10'],'Starter'],
 ['all five, Essential',['20','15','40','10','10'],'Essential'],
 ['only one field',['25','','','',''],'Starter'],
 ['no fields, Starter chosen',['','','','',''],'Starter'],
 ['only appointments field, Starter (not included)',['','','','10',''],'Starter'],
 ['letters',['abc','','','',''],'Essential'],
 ['negative',['-20','15','','',''],'Essential'],
 ['decimals',['19.99','14.5','','',''],'Essential'],
 ['huge',['99999999999','','','',''],'Essential'],
 ['comma',['1,200','','','',''],'Essential'],
];
await page.reload({waitUntil:'networkidle'});
let base2=await secLines('pay-page');
for(const [name,vals,plan] of pcases){
  await page.getByLabel(plan).first().check(); await page.waitForTimeout(150);
  for(let i=0;i<5;i++){ const loc=page.locator('#'+pids[i]); if(await loc.isEnabled()) await loc.fill(vals[i]); }
  await page.waitForTimeout(250);
  const r = diff(await secLines('pay-page'),base2);
  out.compare.push({name,input:vals,plan,result:r,hasBadText:BAD.test(r.join(' '))});
}
// radio default: is a plan preselected before choosing?
out.compareDefaults = await page.evaluate(()=>[...document.querySelectorAll('input[name=pay-plan]')].map(r=>({label:r.labels?.[0]?.innerText.trim(),checked:r.checked})));
// ---------- life calculator
await page.goto('https://mybookstead.com/demo/professional/calculator/',{waitUntil:'networkidle'});
let base3=await secLines('calc-income');
const lids=['calc-income','calc-years','calc-mortgage','calc-debts','calc-education','calc-final','calc-savings','calc-existing'];
const lcases=[
 ['baseline',['60000','10','200000','10000','50000','15000','50000','100000']],
 ['assets exceed needs',['30000','5','0','0','0','10000','900000','500000']],
 ['all zero',['0','0','0','0','0','0','0','0']],
 ['all blank',['','','','','','','','']],
 ['years zero',['60000','0','200000','0','0','0','0','0']],
 ['negative income',['-60000','10','0','0','0','0','0','0']],
 ['letters in income',['abc','10','200000','0','0','0','0','0']],
 ['comma format',['60,000','10','200,000','0','0','0','0','0']],
 ['decimals',['60000.50','10.5','200000','0','0','0','0','0']],
 ['huge',['999999999999','99','999999999999','0','0','0','0','0']],
 ['years 100',['60000','100','0','0','0','0','0','0']],
];
for(const [name,vals] of lcases){
  for(let i=0;i<8;i++) await page.locator('#'+lids[i]).fill(vals[i]);
  await page.waitForTimeout(250);
  const r = diff(await secLines('calc-income'),base3);
  out.life.push({name,input:vals,result:r,hasBadText:BAD.test(r.join(' '))});
}
// ---------- waitlist form states
await page.goto('https://mybookstead.com/waitlist/',{waitUntil:'networkidle'});
const attrs = await page.evaluate(()=>[...document.querySelectorAll('form input,form button')].map(e=>({tag:e.tagName,id:e.id||null,name:e.name||null,type:e.type,autocomplete:e.autocomplete||null,inputmode:e.inputMode||null,required:e.required,maxlength:e.maxLength>0?e.maxLength:null,tabindex:e.getAttribute('tabindex'),ariaHidden:e.closest('[aria-hidden=true]')?true:false,rect:(()=>{const r=e.getBoundingClientRect();return Math.round(r.x)+','+Math.round(r.y)+' '+Math.round(r.width)+'x'+Math.round(r.height)})(),style:(e.parentElement?.getAttribute('style')||'').slice(0,80),cls:(e.parentElement?.className||'').slice(0,60)})));
out.waitlist.fields=attrs;
const states={};
const state=async(label)=>({label,focus:await page.evaluate(()=>{const e=document.activeElement;return (e.id||e.name||e.tagName)}),alerts:await page.evaluate(()=>[...document.querySelectorAll('[role=alert],[aria-live]')].map(e=>({role:e.getAttribute('role'),live:e.getAttribute('aria-live'),text:e.innerText.trim().slice(0,100)})).filter(a=>a.text)),invalid:await page.evaluate(()=>[...document.querySelectorAll('[aria-invalid=true]')].map(e=>e.id||e.name)),describedby:await page.evaluate(()=>[...document.querySelectorAll('input')].filter(i=>i.getAttribute('aria-describedby')).map(i=>i.id+' -> '+i.getAttribute('aria-describedby'))),submitDisabled:await page.evaluate(()=>[...document.querySelectorAll('form button')].map(b=>b.disabled))});
const submit=async()=>{await page.locator('form button[type=submit], form button').last().click(); await page.waitForTimeout(600)};
await submit(); out.waitlist.blank=await state('blank submit');
await page.fill('#wl-email','not-an-email'); await submit(); out.waitlist.badEmail=await state('bad email');
await page.fill('#wl-email','a@b'); await submit(); out.waitlist.noTld=await state('a@b (no dot)');
await page.fill('#wl-email','test@example.com'); await submit(); out.waitlist.noConsent=await state('valid email, no consent');
await page.fill('#wl-email','x'.repeat(300)+'@example.com'); await submit(); out.waitlist.longEmail=await state('300-char email');
await page.fill('#wl-email',''); 
// storage after interactions
await page.goto('https://mybookstead.com/?lang=es',{waitUntil:'networkidle'});
out.storage = await page.evaluate(()=>({localStorage:Object.fromEntries(Object.entries(localStorage).map(([k,v])=>[k,v.slice(0,60)])),sessionStorage:Object.fromEntries(Object.entries(sessionStorage).map(([k,v])=>[k,v.slice(0,60)])),cookies:document.cookie}));
out.storage.cookiesViaContext=(await ctx.cookies()).map(c=>({name:c.name,domain:c.domain,secure:c.secure,httpOnly:c.httpOnly,sameSite:c.sameSite,expires:c.expires}));
fs.writeFileSync('/path/to/workdir/data/calculators-and-forms.json',JSON.stringify(out,null,1));
for(const k of ['commission','compare','life']) console.log('#'+k+' bad-text cases:',out[k].filter(x=>x.hasBadText).map(x=>x.name));
console.log(JSON.stringify(out.commission.slice(0,21).map(c=>[c.name,c.result.slice(0,3)]),null,0));
await b.close();
