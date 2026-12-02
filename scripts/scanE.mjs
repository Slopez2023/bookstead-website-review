import { chromium } from 'playwright-core';
import fs from 'fs';
const S = '/path/to/workdir';
const EXE = '/path/to/chrome-headless-shell';
const pages = Object.keys(JSON.parse(fs.readFileSync(S + '/crawl.json', 'utf8')).pages);
const P = JSON.parse(fs.readFileSync(S + '/data/pages.json', 'utf8'));
const b = await chromium.launch({ executablePath: EXE });
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const out = { es: {}, persistence: {}, anchors: [], typography: {} };
const lines = async () => page.evaluate(() => document.body.innerText.split('\n').map(s => s.trim()).filter(s => s.length > 1));
const desc = async () => page.evaluate(() => document.querySelector('meta[name=description]')?.content);

// ---- ES vs EN on all pages
for (const p of pages) {
  await page.goto('https://mybookstead.com' + p, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const en = { lines: await lines(), title: await page.title(), h1: await page.evaluate(() => document.querySelector('h1')?.innerText.replace(/\n/g, ' ')), desc: await desc() };
  await page.goto('https://mybookstead.com' + p + '?lang=es', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const es = { lines: await lines(), title: await page.title(), h1: await page.evaluate(() => document.querySelector('h1')?.innerText.replace(/\n/g, ' ')), lang: await page.evaluate(() => document.documentElement.lang), desc: await desc() };
  const enSet = new Set(en.lines);
  const same = es.lines.filter(l => enSet.has(l) && /[A-Za-z]{3,}[ _:·-]+[A-Za-z]{3,}/.test(l));
  out.es[p] = { enLines: en.lines.length, esLines: es.lines.length, enTitle: en.title, esTitle: es.title, enH1: en.h1, esH1: es.h1, esLang: es.lang, esDescSameAsEn: es.desc === en.desc, identicalLines: same };
}

// ---- ES persistence
await page.goto('https://mybookstead.com/?lang=es', { waitUntil: 'networkidle' });
await page.locator('header a[href^="/security/"]').first().click();
await page.waitForTimeout(700);
out.persistence.afterNavLinkFromEsHome = { url: page.url(), lang: await page.evaluate(() => document.documentElement.lang), h1: await page.evaluate(() => document.querySelector('h1').innerText) };
await page.goto('https://mybookstead.com/security/', { waitUntil: 'networkidle' });
out.persistence.freshLoadNoParam = { url: page.url(), lang: await page.evaluate(() => document.documentElement.lang) };
await page.goto('https://mybookstead.com/', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /Español/ }).first().click();
await page.waitForTimeout(500);
out.persistence.afterToggleOnHome = { url: page.url(), lang: await page.evaluate(() => document.documentElement.lang) };
await page.locator('header a[href^="/templates/"]').first().click();
await page.waitForTimeout(700);
out.persistence.afterToggleThenNav = { url: page.url(), lang: await page.evaluate(() => document.documentElement.lang) };
await page.goBack();
await page.waitForTimeout(500);
out.persistence.afterBack = { url: page.url(), lang: await page.evaluate(() => document.documentElement.lang) };

// ---- hash anchors
const seen = new Set();
for (const p of pages) {
  for (const l of P[p].links) {
    if (!l.href.includes('#') || l.href === '#') continue;
    const [path, hash] = l.href.split('#');
    const target = path === '' ? p : path;
    const key = target + '#' + hash;
    if (seen.has(key) || !target.startsWith('/')) continue;
    seen.add(key);
    await page.goto('https://mybookstead.com' + target, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    const ok = await page.evaluate(h => !!document.getElementById(h), hash);
    out.anchors.push({ from: p, href: l.href, target, id: hash, exists: ok });
  }
}

// ---- typography + contrast
async function typo(url, w, h, label) {
  const c = await b.newContext({ viewport: { width: w, height: h } });
  const pg = await c.newPage();
  await pg.goto(url, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => {
    const fam = {}, size = {}, weights = {};
    let words = 0;
    document.querySelectorAll('body *').forEach(e => {
      const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ');
      if (!own) return;
      const cs = getComputedStyle(e);
      const n = own.split(/\s+/).length;
      words += n;
      const f = cs.fontFamily.split(',')[0].replace(/"/g, '');
      fam[f] = (fam[f] || 0) + n;
      const s = Math.round(parseFloat(cs.fontSize) * 10) / 10;
      size[s] = (size[s] || 0) + n;
      weights[cs.fontWeight] = (weights[cs.fontWeight] || 0) + n;
    });
    const hs = t => {
      const e = [...document.querySelectorAll(t)].find(x => x.getBoundingClientRect().height > 0);
      if (!e) return null;
      const c = getComputedStyle(e);
      return { size: c.fontSize, lh: c.lineHeight, weight: c.fontWeight, family: c.fontFamily.split(',')[0].replace(/"/g, '') };
    };
    const p = [...document.querySelectorAll('main p')].find(x => x.getBoundingClientRect().height > 0 && x.innerText.length > 80);
    const parse = c => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; };
    const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
    const bgOf = e => {
      const layers = []; let n = e, img = false;
      while (n && n.nodeType === 1) {
        const cs = getComputedStyle(n);
        if (cs.backgroundImage && cs.backgroundImage !== 'none') img = true;
        const c = parse(cs.backgroundColor);
        if (c.a > 0) layers.push(c);
        if (c.a >= 0.99) break;
        n = n.parentElement;
      }
      let base = { r: 255, g: 255, b: 255, a: 1 };
      for (const l of layers.reverse()) base = over(l, base);
      return { bg: base, img };
    };
    const pairs = {};
    document.querySelectorAll('body *').forEach(e => {
      const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ');
      if (!own || e.getBoundingClientRect().height === 0) return;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.opacity === '0') return;
      const fgc = parse(cs.color);
      const { bg, img } = bgOf(e);
      const fg = over(fgc, bg);
      const L1 = lum(fg), L2 = lum(bg);
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight);
      const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
      const need = large ? 3 : 4.5;
      const key = cs.color + ' on rgb(' + Math.round(bg.r) + ', ' + Math.round(bg.g) + ', ' + Math.round(bg.b) + ') ' + Math.round(fs) + 'px';
      if (!pairs[key]) pairs[key] = { ratio: Math.round(ratio * 100) / 100, need, fs, onImage: img, count: 0, sample: own.slice(0, 40) };
      pairs[key].count++;
    });
    const lows = Object.entries(pairs).map(([k, v]) => ({ pair: k, ...v })).sort((a, b) => a.ratio - b.ratio);
    return { words, families: fam, sizes: size, weights, h1: hs('h1'), h2: hs('h2'), h3: hs('h3'), body: p ? { size: getComputedStyle(p).fontSize, lh: getComputedStyle(p).lineHeight } : null, pairsTotal: lows.length, failing: lows.filter(x => x.ratio < x.need).slice(0, 10), lowest: lows.slice(0, 8) };
  });
  out.typography[label] = r;
  await c.close();
}
for (const [u, w, h, l] of [
  ['https://mybookstead.com/', 1280, 800, 'home-desktop'],
  ['https://mybookstead.com/', 390, 844, 'home-phone'],
  ['https://mybookstead.com/security/', 1280, 800, 'security-desktop'],
  ['https://mybookstead.com/templates/', 1280, 800, 'templates-desktop'],
  ['https://mybookstead.com/office/', 1280, 800, 'office-desktop'],
  ['https://mybookstead.com/founders/', 1280, 800, 'founders-desktop'],
  ['https://mybookstead.com/waitlist/', 1280, 800, 'waitlist-desktop'],
  ['https://mybookstead.com/demo/professional/', 1280, 800, 'demo-professional-desktop'],
  ['https://mybookstead.com/demo/essential/', 1280, 800, 'demo-essential-desktop'],
  ['https://mybookstead.com/demo/card/', 390, 844, 'demo-card-phone'],
]) await typo(u, w, h, l);

fs.writeFileSync(S + '/data/es-anchors-typography.json', JSON.stringify(out, null, 1));
console.log('PERSISTENCE', JSON.stringify(out.persistence));
console.log('ANCHORS checked', out.anchors.length, 'missing:', JSON.stringify(out.anchors.filter(a => !a.exists)));
for (const [k, v] of Object.entries(out.typography)) console.log(k, '| failing', v.failing.length, '| lowest', v.lowest[0]?.ratio, v.lowest[0]?.pair, v.lowest[0]?.onImage ? '(over image)' : '');
await b.close();
