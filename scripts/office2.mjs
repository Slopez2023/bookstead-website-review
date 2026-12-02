import { chromium } from 'playwright-core';
const EXE = '/path/to/chrome-headless-shell';
const b = await chromium.launch({ executablePath: EXE });
const page = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await page.goto('https://mybookstead.com/office/', { waitUntil: 'networkidle' });
const body = async () => page.evaluate(() => document.querySelector('main').innerText.split('\n').map(s => s.trim()).filter(Boolean));
console.log('TOUR TABS:', await page.evaluate(() => [...document.querySelectorAll('[role=tab],button')].map(b => b.innerText.trim().replace(/\n/g, ' ')).filter(t => /^0\d/.test(t))));
for (const t of ['01', '02', '03', '04']) {
  const tab = page.locator('button', { hasText: new RegExp('^' + t) }).first();
  if (await tab.count()) { const before = await body(); await tab.click(); await page.waitForTimeout(400); const after = await body(); const added = after.filter(l => !before.includes(l)).slice(0, 12); console.log('TAB', t, '=> new lines:', JSON.stringify(added)); }
}
const personas = ['In an agency or IMO', 'Independent (WhatsApp & Excel)', 'Captive (single carrier)', 'Licensed on pause', 'Cost, chargebacks & call nerves', 'See your data & export tab'];
for (const p of personas) {
  const el = page.locator('button', { hasText: p }).first();
  console.log('PERSONA', p, 'count', await el.count());
  if (await el.count()) { const before = await body(); await el.click(); await page.waitForTimeout(400); const after = await body(); console.log('  new lines:', JSON.stringify(after.filter(l => !before.includes(l)).slice(0, 8)), '| url', page.url()); }
}
await b.close();
