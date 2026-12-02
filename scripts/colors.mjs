import { chromium } from 'playwright-core';
import fs from 'fs';
const S = '/path/to/workdir';
const EXE = '/path/to/chrome-headless-shell';
const b = await chromium.launch({ executablePath: EXE });
const out = {};
for (const [label, url] of [['marketing', 'https://mybookstead.com/'], ['security', 'https://mybookstead.com/security/'], ['demo-professional', 'https://mybookstead.com/demo/professional/'], ['demo-card', 'https://mybookstead.com/demo/card/']]) {
  const page = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  out[label] = await page.evaluate(() => {
    const hex = c => { const m = c.match(/[\d.]+/g).map(Number); if (m.length > 3 && m[3] === 0) return null; return '#' + [m[0], m[1], m[2]].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase() + (m.length > 3 && m[3] < 1 ? ' @' + m[3] : ''); };
    const bg = {}, fg = {}, bd = {};
    document.querySelectorAll('body *').forEach(e => {
      const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
      const cs = getComputedStyle(e);
      const area = Math.min(r.width * r.height, 1280 * 4000);
      const b1 = hex(cs.backgroundColor); if (b1) bg[b1] = (bg[b1] || 0) + Math.round(area / 1000);
      if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) { const f = hex(cs.color); if (f) fg[f] = (fg[f] || 0) + 1; }
      if (parseFloat(cs.borderTopWidth) > 0) { const c = hex(cs.borderTopColor); if (c) bd[c] = (bd[c] || 0) + 1; }
    });
    const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 9);
    return { background: top(bg), text: top(fg), border: top(bd), radius: [...new Set([...document.querySelectorAll('button,a,input,section>div')].map(e => getComputedStyle(e).borderRadius).filter(r => r !== '0px'))].slice(0, 8) };
  });
  await page.close();
}
fs.writeFileSync(S + '/data/colors.json', JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(out)) console.log('##', k, '\n bg', JSON.stringify(v.background), '\n text', JSON.stringify(v.text), '\n border', JSON.stringify(v.border), '\n radius', JSON.stringify(v.radius));
await b.close();
