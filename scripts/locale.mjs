import { chromium } from 'playwright-core';
const EXE = '/path/to/chrome-headless-shell';
const b = await chromium.launch({ executablePath: EXE });
for (const loc of ['es-US', 'es-MX', 'en-US']) {
  const ctx = await b.newContext({ locale: loc, extraHTTPHeaders: { 'Accept-Language': loc + ',' + loc.slice(0, 2) + ';q=0.9' } });
  const page = await ctx.newPage();
  await page.goto('https://mybookstead.com/', { waitUntil: 'networkidle' });
  console.log(loc, '=> html lang:', await page.evaluate(() => document.documentElement.lang), '| navigator.language:', await page.evaluate(() => navigator.language), '| h1:', (await page.evaluate(() => document.querySelector('h1').innerText)).replace(/\n/g, ' ').slice(0, 40));
  await ctx.close();
}
await b.close();
