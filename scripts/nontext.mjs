import { chromium } from 'playwright-core';
import fs from 'fs';
const S = '/path/to/workdir';
const EXE = '/path/to/chrome-headless-shell';
const b = await chromium.launch({ executablePath: EXE });
const out = [];
const fn = () => {
  const parse = c => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; };
  const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const L1 = lum(a), L2 = lum(b); return Math.round((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05) * 100) / 100; };
  const bgOf = e => { let n = e.parentElement; while (n) { const c = parse(getComputedStyle(n).backgroundColor); if (c.a > 0.99) return c; n = n.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const rows = [];
  const sel = ['#calc-premium', '#pay-page', '#wl-email', '#wl-consent', 'input[name=pay-plan]', 'input[name=name]', 'input[name=phone]', 'select[name=line]', 'textarea[name=message]'];
  for (const s of sel) {
    const e = document.querySelector(s); if (!e) continue;
    const cs = getComputedStyle(e); const parentBg = bgOf(e); const fill = parse(cs.backgroundColor);
    const border = parse(cs.borderTopColor); const bw = parseFloat(cs.borderTopWidth);
    const outline = parse(cs.outlineColor);
    rows.push({ selector: s, type: e.type, borderPx: bw, borderColor: cs.borderTopColor, fieldFill: cs.backgroundColor, parentBg: 'rgb(' + parentBg.r + ',' + parentBg.g + ',' + parentBg.b + ')', borderVsParent: bw > 0 ? ratio(border, parentBg) : null, fillVsParent: fill.a > 0.99 ? ratio(fill, parentBg) : null });
  }
  return rows;
};
for (const [url, label] of [['https://mybookstead.com/', 'home'], ['https://mybookstead.com/waitlist/', 'waitlist'], ['https://mybookstead.com/demo/essential/', 'demo-essential'], ['https://mybookstead.com/demo/professional/calculator/', 'demo-calculator']]) {
  const page = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  const r = await page.evaluate(fn);
  r.forEach(x => out.push({ page: label, ...x }));
  await page.close();
}
fs.writeFileSync(S + '/data/non-text-contrast.json', JSON.stringify(out, null, 1));
for (const x of out) console.log(x.page, x.selector, x.type, 'border', x.borderPx + 'px', x.borderColor, 'on', x.parentBg, '=>', x.borderVsParent, ':1 | fill', x.fieldFill, 'vs parent', x.fillVsParent);
await b.close();
