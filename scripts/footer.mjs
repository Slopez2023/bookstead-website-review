import { chromium } from 'playwright-core';
const EXE = '/path/to/chrome-headless-shell';
const b = await chromium.launch({ executablePath: EXE });
const page = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await page.goto('https://mybookstead.com/', { waitUntil: 'networkidle' });
console.log(await page.evaluate(() => document.querySelector('footer').innerText));
await b.close();
