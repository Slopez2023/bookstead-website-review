import json, collections, os, re, sys

S = '/path/to/workdir'
OUT = '/path/to/bookstead-review'
os.makedirs(OUT, exist_ok=True)

P = json.load(open(S + '/data/pages.json'))
A = json.load(open(S + '/a11y.json'))
C = json.load(open(S + '/data/calculators-and-forms.json'))
E = json.load(open(S + '/data/es-anchors-typography.json'))
CR = {t: json.load(open(S + '/data/contrast-combos-%s.json' % t)) for t in ['card', 'essential', 'professional']}
PZ = json.load(open(S + '/data/personalize-effects.json'))


def table(headers, rows):
    out = '| ' + ' | '.join(headers) + ' |\n|' + '|'.join(['---'] * len(headers)) + '|\n'
    for r in rows:
        out += '| ' + ' | '.join(str(x).replace('|', '\\|').replace('\n', ' ') for x in r) + ' |\n'
    return out


def w(name, text):
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(text)
    print('wrote', name, len(text) // 1024, 'KB')


def h1(p):
    for x in P[p]['headings']:
        if x.startswith('h1:'):
            return x[4:].strip()
    return ''


def total_kb(p):
    return round(sum(e['transferKB'] for e in P[p]['resources']), 1)


# ======================================================================= 02 inventory
rows = []
for p, r in P.items():
    nform = len([f for f in r['forms'] if f['visible']])
    rows.append([p, r['meta']['title'], h1(p), len(r['headings']), len(r['links']), nform, len(r['images']), 'demo' if p.startswith('/demo') else ('legal' if p.startswith('/legal') else 'marketing')])
inv = table(['Path', '<title>', 'H1', 'Headings', 'Links', 'Visible form fields', 'Images', 'Type'], rows)

ext = collections.defaultdict(set)
for p, r in P.items():
    for l in r['links']:
        h = l['href']
        if h.startswith(('http', 'mailto', 'tel', 'blob')):
            ext[h.split('?')[0][:70] if not h.startswith('blob') else 'blob: (generated .vcf contact file)'].add(p)
extrows = [[k, len(v), ', '.join(sorted(v)[:3]) + (' ...' if len(v) > 3 else '')] for k, v in sorted(ext.items(), key=lambda x: -len(x[1]))]

resrows = []
for e in sorted(P['/']['resources'], key=lambda x: -x['transferKB']):
    resrows.append([e['name'], e['type'], e['transferKB'], e['durationMs']])

anch = E['anchors']
anchrows = [[a['from'], a['href'], 'yes' if a['exists'] else '**NO**'] for a in anch]

w('02-site-inventory.md', '''# 02. Site inventory

What exists on mybookstead.com, as found by a crawl that followed every internal link from the home page (19 pages reached, no orphan pages found by link-following; no sitemap exists to compare against, see [12-seo-and-sharing.md](12-seo-and-sharing.md)).

## Structure

```
/                         Home (sales page, 9 sections)
├── /office/              Interactive demo office ("Try the office. click anything")
├── /templates/           Starter vs Essential vs Professional comparison
├── /security/            Security model, responsibilities, "what you get as a spec"
├── /founders/            10 founding places, rules
├── /whats-new/           Dated progress notes (7 entries)
├── /waitlist/            Email + consent form (the only conversion form)
│   └── /waitlist/privacy/    How the waitlist email is used
├── /legal/privacy/       "Privacy notice (example)" for the demo agent pages
└── /demo/                Fictional agent "Daniel Rivera" (FL, Central Florida)
    ├── /demo/card/                 Starter template (one short page)
    ├── /demo/essential/            Essential template (one long page)
    └── /demo/professional/         Professional template (multi-page, NOT for sale yet)
        ├── guides/   calculator/   appointment/
        ├── life/term-vs-permanent/
        └── aca/subsidies-and-dates/
```

Technology (from the HTML and response headers): a single-page application (the HTML document is 1,198 bytes with an empty `<div id="root">`), built with Vite (hashed `/assets/` filenames) and Tailwind CSS, hosted on Cloudflare. All 19 URLs return real pages with HTTP 200, unknown URLs return a branded 404 with HTTP 404 (not a soft 404).

## All 19 pages

''' + inv + '''
Notes:
- Every page has exactly one `<h1>`, and no page skips a heading level (checked on all 19).
- "Links" counts every `<a href>` including header, footer and repeated calls to action.
- Demo pages carry the fictional agent's own header, so the marketing navigation is absent there; the only route back is the footer link "Page built with Bookstead (demo)".

## Home page resources (first load, desktop)

''' + table(['Resource', 'Type', 'Transfer (KB)', 'Duration (ms)'], resrows) + '''
Totals by type (home): video 1,310 KB (2 requests), CSS and fonts 167 KB, JavaScript 141 KB (5 files, brotli), images 28 KB (3 requests). See [10-performance.md](10-performance.md).

## External and special links

''' + table(['Target', 'Pages that link to it', 'Examples'], extrows) + '''
All 24 links that open a new tab carry `rel="noopener noreferrer"`. The DFS license search (`licenseesearch.fldfs.com`) and the WhatsApp link both responded with HTTP 200 on December 2, 2026. The phone number `(407) 555-0100` and email `daniel.rivera@example.com` are fictional demo values (555-01xx and example.com are reserved for fiction).

## Same-page and cross-page anchors (42 checked)

Every `#hash` link was followed and its target `id` looked up on the destination page. All 42 exist.

''' + table(['Found on', 'Link', 'Target exists'], anchrows))

# ======================================================================= 04 calculators
def calc_tbl(items, showplan=False):
    rows = []
    for c in items:
        res = ' / '.join(c['result']) if c['result'] else '(no result shown: stays on the prompt)'
        inp = ' , '.join(x if x != '' else '(blank)' for x in c['input'])
        rows.append([c['name'], inp + ((' [' + c['plan'] + ']') if showplan else ''), res])
    return table(['Case', 'Inputs in field order', 'What the page showed'], rows)

w('04-calculators-test-log.md', '''# 04. Calculators: full test log

Three calculators were tested with 42 input cases. Method: fill the fields through the browser (Playwright), wait 250 ms, then diff the section text against its empty state so only text that appeared in response to the input is recorded. Raw results: [`data/calculators-and-forms.json`](data/calculators-and-forms.json).

**Summary:** the arithmetic is correct in every normal case (verified by hand below). Edge cases expose five real defects, listed first. No case produced `NaN`, `Infinity`, `undefined` or a blank crash.

## Defects found

| ID | Calculator | Input | Expected | Actual | Severity |
|---|---|---|---|---|---|
| C-1 | Life need (Professional demo) | Income `60000.50`, years `10`, mortgage `200000` | About $600,005 + $200,000 = $800,005 (or a clear "whole dollars only" message) | **$240,202,000.** The decimal point is dropped, so 60000.50 becomes 6,000,050, and the years value is silently capped at 40 | High (silent 100x error in a client-facing money estimate) |
| C-2 | Life need | Years `100` | Message that the maximum is 40, or 100 years used | Result uses 40 years with no message ($2,400,000 for $60,000/yr) | Medium (silent change) |
| C-3 | Commission | Premium `1e3` | $1,000 premium, or a "not a number" message | Letters are stripped, so `1e3` becomes `13`: result $26 a month | Low (rare input, but silent) |
| C-4 | Commission | Premium `1.200,50` (European format), or `1111...` (40 digits), or `999999999999` | Format-specific or "too large" message | All three show **"Enter a number greater than 0."**, which is false for the first and wrong for the other two | Medium (the product is bilingual; period-as-thousands is common in Latin America) |
| C-5 | Commission | Own-contract level `150` (%) | Warning: a commission over 100% of premium is impossible | Accepted: shows "Difference: $6,501 a month" | Medium (this is the headline persuasion tool; impossible input produces a bigger "saving") |
| C-6 | All three | Negative values (`-1200`, `-40`, `-20`, `-60000`) | Rejected or shown as negative | The minus sign is silently dropped and the number used as positive | Low |
| C-7 | Life need | `999999999999` income, 99 years | A sanity limit | Shows **$40,999,999,999,959** with no cap (commission and compare calculators do cap and explain) | Low |

Consistency note: the commission calculator handles decimals correctly (`1200.50` gives $2,431, hand check 1,200.50 x 40.5% x 5 = $2,431) and the life calculator does not. They appear to use different number parsers.

## 1. Commission calculator (home page, "Do the math with your own numbers")

Formula, confirmed from results: monthly commission = premium x level % x policies sold per month. "With your own office" = own-contract commission minus the monthly plan price. Hand check of the baseline: 1,200 x 40% x 5 = **$2,400**; 1,200 x 80% x 5 = $4,800 - $99 = **$4,701**; difference **$2,301**. All three match what the page shows.

Field rules observed: policies must be a whole number 0 to 999 ("Enter a whole number from 0 to 999."); price must be above 0 (so a zero price shows "Enter a number greater than 0."; this also means the tool cannot model a free tier); the result only appears when all five fields are valid ("Fill in the five fields to see the result.").

Good behavior: the calculator shows **negative** differences honestly ("Difference: -$2,499 a month" when own contracts pay less than the agency, "-$99" when levels are equal). That makes the tool more credible than one that only ever shows a gain.

''' + calc_tbl(C['commission']) + '''
## 2. Plan comparison (home page, "What you pay for separately today, already in your office")

Adds up what the visitor pays today for five services, then is meant to compare with the chosen plan. When Starter is chosen, the appointments field is **disabled** (Starter does not include it) and its amount is excluded from the total, with the note "The Essential template includes this; the plan you chose does not, so it is left out of the result." Hand check: 20+15+40+10+10 = 95 for Essential; 85 for Starter (10 excluded). Both match.

Every result ends with **"Prices aren't published yet."**, so no comparison is ever completed (see [06-ux-and-conversion.md](06-ux-and-conversion.md), finding F-01). Amounts above 100,000 get a clear message ("Enter a number from 0 to 100,000.").

''' + calc_tbl(C['compare'], True) + '''
## 3. Life insurance need (Professional demo, `/demo/professional/calculator/`)

Formula, confirmed: need = income x years + mortgage + other debts + education + final expenses; shown result = need minus (savings + existing insurance), floored at $0. Baseline hand check: 60,000 x 10 = 600,000 + 200,000 + 10,000 + 50,000 + 15,000 = 875,000; minus (50,000 + 100,000) = **$725,000**. Matches.

Good behavior: when assets exceed needs the result floors at $0 and still shows the working ("$160,000 in needs minus $1,400,000 you already have"), and the page states it "runs only in your browser: nothing is sent or saved". Blank fields count as 0.

''' + calc_tbl(C['life']))

# ======================================================================= 07 mobile
mrows = []
for p, r in P.items():
    ph, tb, dk = r['widths']['phone'], r['widths']['tablet'], r['widths']['desktop']
    pin = ph['stickyHeaderPx']
    mrows.append([p, ph['scrollHeight'], round(ph['scrollHeight'] / 844, 1), tb['scrollHeight'], dk['scrollHeight'], pin, (str(round(pin / 844 * 100)) + '%') if pin else '0', ph['interactive'], ph['smallTargets'], ph['fontUnder12'] + ph['font12to13']])
mob = table(['Page', 'Phone height (px)', 'Phone screens', 'Tablet height', 'Desktop height', 'Pinned header (px)', '% of 844 px screen', 'Interactive elements', 'Targets under 24 px', 'Text elements under 13 px'], mrows)

w('07-mobile-experience.md', '''# 07. Mobile experience

Measured at 390 x 844 (phone, touch emulation), 768 x 1024 (tablet) and 1280 x 800 (desktop). Raw per-page data: [`data/pages.json`](data/pages.json).

## Headline numbers

- **No page scrolls sideways at any of the three widths** (19 pages x 3 widths, `scrollWidth` never exceeded the viewport). That is a clean result.
- **The pinned header takes 105 px (12%) of the phone screen on every marketing page, 133 px (16%) on the Starter and Essential demos, 153 px (18%) on the office demo and 185 px (22%) on every Professional demo page.** It is made of stacked bars: the yellow launch banner (two lines on a phone), the demo notice(s), and the navigation. All of them stay stuck while scrolling.
- **The home page is 14,843 px tall on a phone: 17.6 screens.** On desktop it is 8,865 px. The two calculators sit at roughly 7,070 to 7,900 px.
- 12 px is the smallest text size and it carries the launch banner on phones ("we are not taking orders yet"). On the phone home page 67 text elements are under 13 px.

## Per-page table

''' + mob + '''
"Phone screens" = phone height / 844. "Targets under 24 px" counts visible links, buttons and inputs smaller than 24 x 24 CSS px, the minimum in WCAG 2.2 criterion 2.5.8 (inline links inside sentences are exempt under that criterion, so the real failure count is lower; see [09-accessibility.md](09-accessibility.md)).

## Where the pinned header comes from

Measured on `/demo/professional/` at 390 px wide: three stacked bars inside one sticky `<header>`: (1) dark bar "Demo of the Professional plan, which isn't for sale yet. It has no date or price." (2 lines), (2) yellow bar "Demo: fictional agent. This page doesn't sell insurance or collect data." plus a Personalize button (3 lines on a phone), (3) the agent navigation. Total 185 px, leaving 659 px for content on an 844 px screen, before any browser chrome. On a smaller phone (for example 360 x 640 visible after browser bars) the pinned header would cover roughly a third of the visible screen.

## Home page, phone: first screen

The first screen shows the banner, logo, EN/ES toggle, menu button, the headline, the sub-line, the primary button and "See the plans". The headline and primary button are visible without scrolling, which is good. Missing from this screen: any mention of Florida (see F-02), any price (F-01), and what the product costs to try. Screenshot: [`evidence/slices/hp-0.jpg`](evidence/slices/hp-0.jpg).

## Comparison tool on a phone

The "What you pay for separately today" tool lays out five numeric fields, then two plan radio buttons, then the result, in one column. Measured positions on a phone: first field at 7,069 px, last field at 7,673 px, plan radios at 7,785 px, result at about 7,880 px. A visitor typing in the first field must scroll roughly 800 px to see whether anything happened. On desktop the result sits beside the fields. All number fields correctly request the numeric keyboard (`inputmode="decimal"`) and use 16 px text, which avoids iOS auto-zoom (good).

## Menu

The hamburger opens a list with Home, Office, Templates, Security, Founders, What's new and the main call to action, and `aria-expanded` switches to true. Pressing **Esc did not close it** in the test (see F-20).

## Slow-connection test

Emulated "slow 4G" phone (1.6 Mbps down, 750 kbps up, 150 ms latency, 4x slower CPU), home page, cold cache:

| Metric | Result | Common guideline |
|---|---|---|
| First contentful paint | 2.33 s | under 1.8 s is "good" |
| Largest contentful paint | 2.70 s | under 2.5 s is "good" |
| Layout shift | 0 | under 0.1 |
| Load event | 1.36 s | |
| Transferred | 1,483 KB | |

The largest cost is the 1.27 MB hero video (86% of bytes). Under a reduced-motion preference the video is not loaded at all (verified: no `<video>` element exists), which is the right behavior.

## Recommendations (see backlog F-07, F-08, F-09)

1. Keep only the main navigation pinned (about 56 px). Let the launch and demo banners scroll away or collapse into one line.
2. On phones, pin a slim result bar while the visitor types in the calculators, or move the calculators to their own pages.
3. Serve the poster image instead of the video on narrow screens and when the browser sends `Save-Data`.
4. Raise the banner text from 12 px to at least 13 to 14 px.
''')

# ======================================================================= 09 accessibility
rules = collections.defaultdict(lambda: {'impact': '', 'en': set(), 'es': set(), 'nodes': 0, 'sample': ''})
for k, v in A.items():
    lang, path = k.split(':', 1)
    for x in v['v']:
        r = rules[x['id']]
        r['impact'] = x['impact']
        r[lang].add(path)
        r['nodes'] += x['n']
        if not r['sample']:
            r['sample'] = x['sample']
arows = []
for rid, r in rules.items():
    arows.append([rid, r['impact'], len(r['en']), len(r['es']), r['nodes'], '`' + re.sub(r'\s+', ' ', r['sample'])[:90].replace('`', "'") + '`'])
pagerows = []
for p in P:
    en = [x for x in A.get('en:' + p, {'v': []})['v']]
    es = [x for x in A.get('es:' + p, {'v': []})['v']]
    pagerows.append([p, ', '.join(sorted({x['id'] for x in en})) or 'none', ', '.join(sorted({x['id'] for x in es})) or 'none'])

kb = []
for p, r in P.items():
    kb.append([p, r['keyboard']['tabStopsBeforeMain'] if r['keyboard']['tabStopsBeforeMain'] >= 0 else 'n/a', 'yes' if r['landmarks']['skipLink'] else 'no', r['landmarks']['nav'], r['landmarks']['main'], r['landmarks']['aside'], r['landmarks']['footer']])

w('09-accessibility.md', '''# 09. Accessibility

Standard used: WCAG 2.2 level AA, plus axe-core "best-practice" rules. Tools: axe-core 4.10.2 run in Chromium on all 19 pages in English **and** Spanish (38 page states), plus manual tests: keyboard traversal, form error behavior, target sizes, contrast by pixel sampling, reduced-motion emulation, and a 324-run contrast sweep of the Personalize options ([13-branding-and-theme.md](13-branding-and-theme.md)). Automated tools find roughly a third of real accessibility problems; the lack of screen-reader testing is listed in [15-methodology-and-limits.md](15-methodology-and-limits.md).

## Result in one line

**No serious or critical issues were found by axe on any of the 38 page states.** Three moderate best-practice items remain, and manual testing found five smaller issues. This is better than most sites at this stage.

## axe results, aggregated

''' + table(['Rule', 'Impact', 'Pages affected (EN)', 'Pages affected (ES)', 'Total elements', 'Example element'], arows) + '''
What each means:
- `landmark-complementary-is-top-level`: an `<aside>` is nested inside another landmark. On the office tour and the demo pages the "situation" side note sits inside `<main>`. Fix: move it out of `<main>` or change its element/role.
- `region`: some content is not inside any landmark (for example the floating WhatsApp button on demo pages, which is outside `<main>`). Fix: put it in a labelled landmark or `<aside>`.
- `landmark-unique`: two sections on `/templates/` share the same landmark label. Fix: give each a distinct `aria-label`/heading association.

## Per-page axe findings

''' + table(['Page', 'English rules triggered', 'Spanish rules triggered'], pagerows) + '''
## Keyboard and landmarks

''' + table(['Page', 'Tab stops before main content', 'Skip link', '`<nav>`', '`<main>`', '`<aside>`', '`<footer>`'], kb) + '''
- A "Skip to content" link exists on every page except `/legal/privacy/`, and its `#main` target exists. After 9 to 11 Tab presses the focus reaches the main content when the skip link is not used.
- Focus indicators are visible on all interactive controls tested (2 px solid outline on buttons, browser default ring on links). No control with a missing focus indicator was found.
- **Menu:** pressing Esc does not close the open phone menu (`aria-expanded` stays `true`).
- **Route changes:** the page title and H1 update on each in-app navigation and scroll resets to the top, but focus lands on the app's top-level container instead of the new page heading, so a screen-reader user may not hear that the page changed.
- `/legal/privacy/` (the demo agent's example privacy notice) has a `<main>` but no header, no navigation and no skip link; the first Tab stop is its Back button. Low impact because the page is short.

## Forms

- All 103 visible form fields across the 19 pages have an accessible label (none unlabeled).
- The waitlist form is a model implementation: errors use `role="alert"`, fields get `aria-invalid="true"` and `aria-describedby` pointing at the message, focus jumps to the first invalid field, the email field has `autocomplete="email"` and `maxlength=254`, and the spam honeypot is off-screen (`left:-10000px`), `tabindex="-1"`, `aria-hidden`. Values tested: blank, `not-an-email`, `a@b`, a 300-character address, valid email without consent. All were handled correctly, and none sent a request.
- Demo forms: the only submit control is a **disabled** button labelled "Demo form" (`type="button"`, `disabled`). A disabled button gives no feedback and reads as broken to assistive technology; it also means the form cannot be tried. See F-04.
- Calculator fields: labelled, `inputmode="decimal"`, `aria-describedby` for hints, `aria-invalid` toggles on bad input.

## Target size (WCAG 2.2, 2.5.8)

On a 390 px phone, interactive elements under 24 x 24 px: 4 to 11 per page, most commonly the **plan radio buttons (16 x 16)** and footer text links (16 to 20 px tall: "info@mybookstead.com" 157 x 16, "How we use your email" 150 x 20, "Who is responsible for what" 182 x 16). Inline links inside sentences are exempt; standalone footer links and bare radio inputs are not unless their clickable area (the label) is larger. Fix: add vertical padding to footer links and make the radio label the full target.

## Color contrast

- axe `color-contrast` reported **no violations** on any of the 38 page states.
- Independent measurement of every visible text color against its computed background on 10 page/width combinations: **0 failing pairs**. The lowest ratio on the marketing site is **4.61:1** (green `rgb(30,122,82)` on beige `rgb(241,239,233)`), used for 48 px text (needs 3:1, so large margin) and, on `/office/`, for 12 px labels (needs 4.5:1: passes by 0.11).
- Text over the animated hero video: sampled the background pixels behind the hero paragraph with the text hidden. Worst case **6.9:1** on desktop and **6.9:1** on phone against `rgb(201,213,232)` text (4.5:1 needed). Passes.
- 324 runs (3 templates x 54 look combinations x 2 widths) of the axe contrast rule: **0 violations** (details in file 13). 1 to 5 elements per run are reported "incomplete" because they sit on images; these need a human look.

## Motion

- `prefers-reduced-motion: reduce`: the hero video is not rendered and no CSS/Web animations run (0 running animations). Compliant.
- Without that preference: the home page has an autoplaying muted looping video with a visible **"Pause background video"** button and a second **"Pause animation"** control, both keyboard reachable (tab stops 11 and 14). This satisfies WCAG 2.2.2 (Pause, Stop, Hide). The animated typewriter headline accents (`connected|`, `click anything|`) include a blinking caret.

## Language and structure

- `<html lang>` is `en` on all pages and switches to `es` with `?lang=es`. Page titles are translated.
- Heading structure: one `<h1>` per page, no skipped levels on any page (heading outlines in [`data/pages.json`](data/pages.json)).
- Images: 7 `<img>` elements, all with width and height attributes (no layout shift); 1 has empty `alt=""` (a decorative Professional template preview on `/templates/`, which is correct for decorative images).
- Text size: smallest text is 11.2 px (hero panel stat labels). Body text is 16 to 20 px.

## Backlog items from this topic

F-20 (menu Esc, focus on route change, landmarks), F-21 (text under 13 px and target sizes). See [01-priority-backlog.md](01-priority-backlog.md).
''')

# ======================================================================= 10 performance
prow = []
for p, r in P.items():
    n = r['nav']
    prow.append([p, n['ttfbMs'], n['dclMs'], n['loadMs'], total_kb(p), len(r['resources']), n['protocol']])
w('10-performance.md', '''# 10. Performance

Method: Chromium (headless) on a fast desktop connection for per-page timings, a separate emulated slow-4G phone run for the home page, and `curl` for header, caching and compression checks. Raw data: [`data/pages.json`](data/pages.json), [`data/headers-and-infra.txt`](data/headers-and-infra.txt).

## Summary

The site is fast on a good connection (every page finishes loading in 0.24 to 0.44 s) and light everywhere except one asset: the hero video. The real performance problems are not speed on a good connection but (1) the weight of the home page on a weak mobile connection and (2) **no browser caching of any asset**.

## Per-page timings (desktop, cold cache)

''' + table(['Page', 'TTFB (ms)', 'DOMContentLoaded (ms)', 'Load (ms)', 'Total transfer (KB)', 'Requests', 'Protocol'], prow) + '''
Timing figures come from the Navigation Timing API on the first uncached load. The HTML for each page is 1.2 KB (the app is client-rendered), so first paint depends on the JavaScript bundle (48 KB main + route chunks, brotli).

## Weight

| Asset class (home page) | Transfer | Note |
|---|---|---|
| Hero video `hero.webm` | 1,274 KB | autoplays on every device; an `.mp4` fallback also exists (`hero.mp4`) |
| Fonts (3 families, woff2) | about 153 KB | Archivo 88 KB, JetBrains Mono 40 KB, Public Sans 26 KB, all preloaded |
| JavaScript (5 files) | 141 KB | main bundle 48 KB; `SalesRouter` chunk 32 KB |
| CSS | 9.6 KB brotli (48.5 KB raw) | |
| Poster image | 36 KB | |
| Product screenshots (3 webp) | 28 KB | lazy-loaded |
| **Total** | about 1,645 KB on desktop, 1,483 KB measured in the slow-4G run | |

Other pages transfer 190 to 440 KB. So one video accounts for about 77 to 86% of the home page's bytes. The video is decorative (a blurred night skyline behind the headline). A 36 KB poster already exists.

## Slow-4G phone (cold cache)

First contentful paint 2.33 s, largest contentful paint 2.70 s (guideline: 2.5 s), cumulative layout shift 0, load event 1.36 s. See [07-mobile-experience.md](07-mobile-experience.md).

## Caching: the main infrastructure finding

Every response, including content-hashed files that can never change, is served with:

```
cache-control: public, max-age=0, must-revalidate
```

| Asset | Cache-Control | Should be |
|---|---|---|
| `/assets/main-Dz4uVQxH.js` (hash in filename) | `max-age=0, must-revalidate` | `public, max-age=31536000, immutable` |
| `/assets/main-Cdi-efnp.css` (hash in filename) | `max-age=0, must-revalidate` | `public, max-age=31536000, immutable` |
| `/assets/*.woff2` (hash in filename) | `max-age=0, must-revalidate` | `public, max-age=31536000, immutable` |
| `/media/hero.webm` (1.27 MB) | `max-age=0, must-revalidate` | `max-age=2592000` or longer, or version the filename |
| `/media/hero-poster.webp`, `/shots/*.webp` | `max-age=0, must-revalidate` | long-lived |
| HTML pages | `max-age=0, must-revalidate` | correct (HTML should revalidate) |

Effect: every revisit makes a conditional request for every asset (Cloudflare answers from its edge, `cf-cache-status: HIT`, so it is quick, but each is still a round trip), and a returning visitor on a weak connection re-checks the 1.27 MB video. The fix is one header rule on the host and costs nothing. The server already sends ETags, so revalidation is cheap rather than a full download.

## Compression and protocol (good)

| Check | Result |
|---|---|
| Brotli on JS | 145,180 B raw to 47,691 B (67% smaller) |
| Brotli on CSS | 48,544 B raw to 9,585 B (80% smaller) |
| Brotli on HTML | 1,198 B to 467 B |
| HTTP version | HTTP/2, with `alt-svc: h3` (HTTP/3 available) |
| TLS | TLS 1.3, certificate by Google Trust Services (WE1), valid Dec 2, 2026 to Mar 2, 2027 |
| TTFB over 5 repeated requests | 113 to 250 ms |
| Redirect `www` to apex | 301 to `https://mybookstead.com/` |
| Missing trailing slash (`/security`) | 307 to `/security/` (a temporary redirect; a 301 is conventional for a permanent URL change) |

## Suggested budget

| Metric | Today | Suggested target |
|---|---|---|
| Home page transfer, phone | about 1,480 KB | under 400 KB (poster instead of video) |
| LCP, slow 4G phone | 2.70 s | under 2.5 s |
| Cache lifetime of hashed assets | 0 s | 1 year, immutable |

## Backlog items from this topic

F-09 (hero video on mobile), F-14 (asset caching). See [01-priority-backlog.md](01-priority-backlog.md).
''')

# ======================================================================= 14 bilingual
esrows = []
for p, e in E['es'].items():
    ident = [x for x in e['identicalLines'] if x not in ('Daniel Rivera',)]
    esrows.append([p, e['enLines'], e['esLines'], e['esTitle'], 'same' if e['esTitle'] == e['enTitle'] else 'translated', e['esLang'], 'English' if e['esDescSameAsEn'] else 'translated', '; '.join(ident)[:80] or 'none'])
pers = E['persistence']
w('14-bilingual-spanish.md', '''# 14. Bilingual (English / Spanish)

Bilingual support is a core promise ("In English and Spanish"). Method: every page loaded in English, then with `?lang=es`; visible text lines compared line by line; titles, H1s, `<html lang>` and meta descriptions compared; language behavior tested across navigation, reload, back button and browser locale.

## Parity: strong

Every one of the 19 pages has **exactly the same number of visible text lines in both languages**, and the Spanish `<title>` and `<h1>` are translated on every page except where the text is a person's name. Spanish is not a thin translation of a few headlines. Example: the home page is 198 lines in each language.

''' + table(['Page', 'EN lines', 'ES lines', 'Spanish `<title>`', 'Title', '`<html lang>`', 'Meta description in Spanish view', 'Lines identical to English (excluding the name "Daniel Rivera")'], esrows) + '''
## What stays in English in the Spanish view

1. **Code-style labels** on the home page (`POST /contact · lang=es`, `consent: call ✓ text ✗ whatsapp ✓`, `office: dr-0001 · owner only`, `pipeline: aca → contacted`, `contact.json · demo`) and on the Security page (`sign_in: own account`, `isolation: per office · every request`, `provider_keys: encrypted per office · write-only`, `access_log: every access recorded`, `backups: daily · per office`). These are readable English sentences, not just code, so a Spanish-only reader meets English there.
2. **The meta description is English on every page in Spanish view** (`<meta name="description">` is identical to the English one). It is invisible to visitors but it is what a search result or a WhatsApp preview shows.
3. The waitlist's off-screen spam-trap field label, "Leave empty". It is hidden and `aria-hidden`, so this has no visitor impact.

## How the language is chosen and kept

| Test | Result |
|---|---|
| Open `/` with no parameter | English |
| Open `/?lang=es` | Spanish; `<html lang="es">` |
| Click the EN/ES toggle | URL becomes `/?lang=es` and the page switches without reload |
| Click a nav link while in Spanish | Keeps Spanish; link goes to `/security/?lang=es` (the parameter is carried on every link) |
| Spanish, then press Back | Stays Spanish |
| Open `/security/` directly (no parameter) after being in Spanish | **English.** Nothing is remembered: no cookie, no localStorage, no sessionStorage (all empty after using Spanish) |
| Browser set to `es-US` or `es-MX`, open `/` | **English.** The site does not read the browser's language |

Consequences:
- A Spanish-speaking agent whose phone is set to Spanish always lands on English first and has to notice the EN/ES toggle (it is visible in the header on every page, which helps). On a site whose selling point is bilingual service, a language prompt or automatic detection is a cheap conversion gain.
- Anyone who shares a Spanish page must share the link with `?lang=es`. A link copied from the address bar after toggling already contains it, so this works naturally; a link typed from memory does not.
- Storing no preference is consistent with the "no trackers, no cookies" claim, and is a legitimate privacy-first choice. The trade-off is only the missing first-visit detection. Browser language detection (reading `Accept-Language` or `navigator.language`) needs no cookie.

## Search implications

There is no `hreflang` annotation, no separate Spanish URL and no canonical tag. Spanish content lives at the same path with a query parameter, which search engines generally treat as a duplicate of the English page. See [12-seo-and-sharing.md](12-seo-and-sharing.md). Because the site is currently set to `noindex`, this does not matter until launch.

## Not assessed

Whether the Spanish reads naturally to a native speaker, whether regional vocabulary suits Florida's Spanish-speaking communities (for example Cuban, Puerto Rican, Colombian, Venezuelan), and whether the legal and consent texts have been reviewed by someone qualified in both languages. A native-speaker review is recommended before launch because the consent and notice texts have legal weight.

## Backlog items from this topic

F-06 (no language detection, English meta description in Spanish view). See [01-priority-backlog.md](01-priority-backlog.md).
''')

# ======================================================================= 13 branding: combos section data
combo_rows = []
for t, d in CR.items():
    res = d['results']
    for width in (390, 1280):
        sub = [x for x in res if x['w'] == width]
        combo_rows.append([t, width, len(sub), sum(1 for x in sub if x['viol']), min(x['incomplete'] for x in sub), max(x['incomplete'] for x in sub)])
combo_tbl = table(['Template', 'Viewport width (px)', 'Combinations tested', 'Combinations with contrast violations', 'Fewest "incomplete" elements', 'Most "incomplete" elements'], combo_rows)
opt_rows = [[t, ', '.join(d['options']['palette']), ', '.join(d['options']['font']), ', '.join(d['options']['hero'])] for t, d in CR.items()]
opt_tbl = table(['Template', 'Palettes (6)', 'Font pairs (3)', 'Cover options (3)'], opt_rows)
open(S + '/data/_combo_tables.json', 'w').write(json.dumps({'combo': combo_tbl, 'opt': opt_tbl}))
print('combo tables saved')
