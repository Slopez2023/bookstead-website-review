# 15. Methodology, limits and reproducibility

## Scope and timing

- **Site:** https://mybookstead.com (marketing site and demo pages; no login area exists).
- **Date:** Wednesday, December 2, 2026. All measurements were taken in one working session; response headers show the times (21:54 to 22:33 UTC for the first runs).
- **What was reviewed:** all 19 pages reachable by following links from the home page, in English and, where noted, Spanish (`?lang=es`).
- **What was not touched:** the waitlist's backend (no real submission was made), anything behind a login (none exists), any system outside the public site. No attack traffic was sent.

## Tools

| Tool | Version / detail | Used for |
|---|---|---|
| Playwright (playwright-core) | 1.65.2, driving the cached Chromium headless shell (build 1234) | Crawling, screenshots, scripted clicks, computed styles, network capture, emulated phones, slow-4G throttling, reduced-motion emulation |
| axe-core | 4.10.2 | Automated accessibility rules (WCAG 2.0/2.1/2.2 A and AA, best-practice), 38 page states plus a 324-run contrast sweep |
| Node.js | 22.22.3 | Running the scripts |
| curl | system | Headers, redirects, compression, TLS, timing, raw HTML as a non-JavaScript client |
| pngjs | 7.0.0 | Sampling background pixels behind hero text for contrast |
| Python 3 | system | Aggregating results and generating the tables in files 02, 04, 07, 09, 10 and 14 |
| macOS `sips` | system | Converting screenshots to JPEG for this folder |

Not used: Lighthouse, WebPageTest, a screen reader, real devices. See "Not covered".

## Test conditions

| Condition | Setting |
|---|---|
| Phone | 390 x 844, touch and mobile emulation, device scale factor 1 (2 for the slow-4G run) |
| Tablet | 768 x 1024 |
| Desktop | 1280 x 800 (some tests 1280 x 900) |
| Slow connection | 1.6 Mbps down, 750 kbps up, 150 ms latency, 4x CPU slowdown, cold cache |
| Normal connection | The reviewer's machine connection, cold browser context for each page |
| Reduced motion | `prefers-reduced-motion: reduce` emulated once on the home page |
| Browser locales tested | `es-US`, `es-MX`, `en-US` (language detection test) |

Timings come from the browser's Navigation Timing and Resource Timing APIs on a first (uncached) load. They are for comparison and trend, not benchmarks; a different machine or network will give different absolute values.

## How each topic was tested

| Topic | Approach | Main raw data |
|---|---|---|
| Inventory | Breadth-first crawl from `/`, following same-origin links, up to 25 pages | `crawl.json`, `pages.json` |
| Logic and flow | Scripted journeys (clicks, typing, Back, menu, keyboard), HTTP redirect checks, 42 anchor lookups | `pages.json`, `es-anchors-typography.json` |
| Calculators | 42 input cases across 3 calculators, diffing result text against the empty state, plus hand calculation of baselines | `calculators-and-forms.json` |
| Truth | Read of all text on the main pages (`text-*.txt`); cross-page comparison; direct tests where a claim is testable (contrast, trackers, headers, dates) | `text-*.txt` |
| UI and visual design | Computed styles (fonts, sizes, colors, radii), full-page and viewport screenshots at three widths | `es-anchors-typography.json`, `colors.json`, `evidence/` |
| Mobile | Heights, pinned header height, target sizes and small-text counts on all 19 pages at 3 widths; slow-4G run | `pages.json` |
| Accessibility | axe-core on 19 pages x 2 languages, keyboard traversal, form states, own contrast calculation, 1.4.11 border contrast, reduced motion | `a11y.json`, `non-text-contrast.json` |
| Performance | Navigation and Resource Timing, `curl` timings and compression, header review, throttled phone run | `pages.json`, `headers-and-infra.txt` |
| Security and privacy | Header review, CSP reading, redirects, TLS, cookie and storage inspection, request-host capture, well-known files | `headers-and-infra.txt` |
| SEO and sharing | Head tags in rendered and raw HTML for all 19 pages (raw fetched with curl), robots and sitemap checks | `raw-vs-rendered-head.json`, `pages.json` |
| Branding and theme | Palette extraction, URL-driven sweep of all 162 Personalize looks (324 contrast runs), font and color effect checks | `contrast-combos-*.json`, `personalize-effects.json`, `colors.json` |
| Bilingual | Line-by-line comparison EN vs ES for 19 pages, language persistence, locale detection | `es-anchors-typography.json` |

## Definitions used

- **Pinned header:** height of the sticky `<header>` element at 390 px width, divided by the 844 px viewport height.
- **Small target:** a visible link, button or input smaller than 24 x 24 CSS px (WCAG 2.2, 2.5.8). Inline links inside sentences are exempt under the standard; they are included in the raw count, so real failures are fewer than the raw counts.
- **Text elements under 13 px:** elements that directly contain text whose computed font size is below 13 px.
- **Contrast pair:** unique combination of computed foreground color, computed background color (composited over ancestors) and font size on one page. Large text is 24 px, or 18.66 px and bold, and needs 3:1; other text needs 4.5:1. Pairs over images or video are measured by pixel sampling instead.
- **Non-text contrast:** the field's border color against the color directly behind the field.
- **Severity:** High = costs sign-ups or gives users wrong information. Medium = real friction or risk. Low = polish. Launch = must be done on launch day.

## Not covered (be careful of these when reading the findings)

1. **A real waitlist submission.** I validated the form's behavior but did not send a valid email, so the success message, the confirmation email, the double opt-in and any server-side validation are untested.
2. **Screen readers.** Automated rules and keyboard checks find part of the problems; real screen-reader testing (VoiceOver, NVDA, TalkBack) was not done.
3. **Real devices and browsers.** All tests ran in Chromium. Safari (iOS) and Firefox were not tested, and emulation does not reproduce real touch, browser bars or font rendering.
4. **Spanish quality.** I compared structure, completeness and the presence of translated titles and headings. I did not judge whether the Spanish reads naturally or suits Florida's Spanish-speaking communities, and I did not review the legal and consent text in either language.
5. **Legal and compliance.** Nothing here is legal advice. Whether the consent language, disclosures, privacy notice or marketing claims satisfy insurance-marketing rules, telephone and text-message consumer law, or state licensing rules is for qualified counsel.
6. **The product.** The office, templates, security controls, backups, deletion and export described on the site do not exist yet; the demo office is a browser-only simulation with fictional data.
7. **Backend security.** No penetration test, authentication test, rate-limit test or server-side validation test.
8. **Longer-term behavior.** One session, one day. No monitoring over time, no uptime or load testing.
9. **Lighthouse scores.** Not run; the equivalent metrics reported here (timings, LCP and layout shift under throttling, accessibility rules, weight) were measured directly.
10. **State-by-state or country-by-country variation** in how the site is served.

## Known limitations of the measurements

- Headless Chromium rendering differs slightly from a user's browser (for example, font hinting), though layout measurements were stable across runs.
- Autoplaying video behaves differently under automation; the hero video was paused for pixel sampling.
- "Largest contentful paint" and "first contentful paint" came from a single throttled run; real-world variation will be larger.
- Contrast sampling over the video used the frame at the moment of capture; other frames could differ, though the overlay is a consistent 75% navy, so large swings are unlikely.
- The axe-core "incomplete" results (1 to 5 per look) are not failures; they are items the tool could not judge.
- A few of my own test attempts were blocked by the site's strict Content Security Policy (for example injecting a `<style>` tag). I used inline style attributes (which the policy permits) or read computed styles instead; this did not affect results.

## Corrections made during the review

For readers comparing this folder with the earlier one-page summary (`summary-report.html`):
- The overall rating moved from 90 (first quick pass) to 83 (visitor-journey pass, the HTML report) to **82** here, after calculator edge cases, header and infrastructure checks, form-field contrast and a full contrast sweep were added.
- "54 combinations tested for contrast" was listed as unverifiable in the summary. It is now **verified** (file 13).
- Contrast of the hero text over the animated video was listed as untested. It is now measured (6.9:1 worst case).
- The summary said the office demo's persona cards "explain who each setup suits" before I had clicked them. I have since tested all of them; they work and are well written (file 03).
- This folder adds findings that the summary does not have: F-11, F-12 (calculator defects), F-13 (no HTTP-to-HTTPS redirect), F-14 (no asset caching), F-22 (no visible company identity), F-23 (faint form-field borders), F-24 (browser-bar color), and the Spanish-detection and raw-title findings inside F-06 and F-16.

## Reproducing the results

All scripts used are in [`scripts/`](scripts/). They are plain Node (`.mjs`) and Python files that read `https://mybookstead.com`; none modifies the site. To rerun:

1. Install Node 22 and run `npm install playwright-core@1.65.2 axe-core@4.10.2 pngjs@7.0.0` in a scratch folder.
2. Point the `EXE` constant in each script at a Chromium or Chrome-for-Testing executable and set the `S` path constant to your working folder.
3. Run `node crawl.mjs <folder>` first (it produces the list of pages), then `scanA.mjs`, `calcs.mjs`, `combos.mjs <card|essential|professional>`, and the others as needed.

| Script | Produces |
|---|---|
| `crawl.mjs` | Page list, per-page info, full-page screenshots at three widths |
| `scanA.mjs` | `pages.json`: structure, meta, forms, resources, keyboard, phone metrics for all pages and widths |
| `a11y.mjs` | `a11y.json`: axe results in English and Spanish |
| `calcs.mjs` | `calculators-and-forms.json`: calculator edge cases and waitlist form states |
| `combos.mjs` | `contrast-combos-<template>.json`: 108 axe contrast runs per template |
| `scanE.mjs` | `es-anchors-typography.json`: Spanish parity, language persistence, anchors, typography, contrast pairs |
| `palettes.mjs`, `pz3.mjs` | `personalize-effects.json` and palette/cover screenshots |
| `colors.mjs`, `nontext.mjs` | `colors.json`, `non-text-contrast.json` |
| `deep1.mjs` to `deep5.mjs`, `flows*.mjs`, `office2.mjs`, `locale.mjs`, `misc.mjs`, `footer.mjs` | Phone, motion, keyboard, navigation, menu, demo and misc checks printed to the console |
| `build_data_docs.py` | Generates the data-driven topic files from the JSON |

## Folder map

| Folder | Contents |
|---|---|
| `/` | The topic files (00 to 15) |
| `data/` | Raw JSON and text from the tests, plus the response headers and the text of each main page |
| `evidence/screens/` | Full-page screenshots of all 19 pages at phone, tablet and desktop widths (JPEG) |
| `evidence/slices/` | Viewport-sized crops used as examples in the findings |
| `evidence/palettes/` | Screenshots of each Personalize palette and cover option on the three templates |
| `scripts/` | The test scripts |
| `summary-report.html` | The one-page visual summary delivered earlier |
