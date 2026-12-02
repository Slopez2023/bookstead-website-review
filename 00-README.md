# Bookstead website review

**Site:** https://mybookstead.com · **Reviewed:** Wednesday, December 2, 2026 · **Scope:** all 19 public pages, English and Spanish, phone, tablet and desktop widths.

This folder is the full evidence behind the review: one file per topic, with measured numbers, the exact inputs and outputs of tests, and a prioritized backlog with a "done when" check for every item. `summary-report.html` is the earlier one-page visual summary; this folder supersedes it where they differ (see [15](15-methodology-and-limits.md), "Corrections").

## The short version

Bookstead is a well-built, honest pre-launch site. Nothing is broken on the pages themselves: no failed requests, no console errors, no sideways scrolling at any width, strict security headers, no trackers, a complete Spanish version, and an unusually accessible waitlist form. The problems are about **winning the visitor** and a handful of **concrete defects**:

1. **No price anywhere**, while both calculators need one. (F-01)
2. **"Florida" is missing from the first screen**, and the waitlist asks only for an email. (F-02)
3. **The life-need calculator has a decimal bug** that turns `60000.50` into a $240 million estimate. (F-11)
4. **Nobody is named**: no company, people or place, while the footer says "software company" and the privacy notice says the company is not yet formed. (F-22)
5. **Phones are crowded**: the pinned header covers 12% to 22% of the screen, the home page is 17.6 screens long, and a 1.27 MB video is most of the page weight. (F-07, F-08, F-09)
6. **Two quick infrastructure fixes**: `http://` is served without redirecting to HTTPS (F-13), and no asset is cached (F-14).

## Scores

My judgment from the evidence, out of 100. Not an automated metric.

| Area | Score | Basis |
|---|---|---|
| Logic and flow | 78 | Everything works; calculators have edge-case defects including one 100x error; price comparison, demo form and Money tab are dead ends; Back loses scroll position |
| Truth and claims | 88 | Claims are consistent across pages; "no trackers", the 54-look contrast claim, headers and dates verified; a few claims unprovable before launch; two wordings to tighten |
| UI | 90 | Clean and consistent; no overflow, clipping or layout shift at any width |
| UX and conversion | 70 | No price, Florida unclear, no visible company identity, phone density, developer-style panels |
| Visual design | 90 | Distinctive, restrained palette and type; some uneven tiles and code styling |
| Branding and theme | 76 | Strong system and voice; provisional logo, no share image, inconsistent browser-bar color |
| Technical (security, speed, accessibility, SEO) | 80 | Excellent headers, TLS, compression and axe results; no HTTP redirect, no caching, faint form borders, intentional noindex |
| **Overall** | **82** | |

## Files

| File | What it covers |
|---|---|
| [01-priority-backlog.md](01-priority-backlog.md) | All 24 findings (F-01 to F-24) with evidence, fix and "done when". Start here to plan work |
| [02-site-inventory.md](02-site-inventory.md) | Every page, structure, resources, external links, 42 anchors |
| [03-logic-and-flow.md](03-logic-and-flow.md) | Ten journeys tested, dead ends, forms, navigation, redirects, the office demo |
| [04-calculators-test-log.md](04-calculators-test-log.md) | 42 calculator cases with inputs and outputs; defects C-1 to C-7 |
| [05-truth-and-claims.md](05-truth-and-claims.md) | Claims register: verified, consistent, unverifiable, wording to adjust; insurance fact check; questions for the owner |
| [06-ux-and-conversion.md](06-ux-and-conversion.md) | The page as the target visitor sees it: price, Florida, offers, identity, waitlist, demo, tone |
| [07-mobile-experience.md](07-mobile-experience.md) | Per-page phone measurements, pinned header table, slow-4G run |
| [08-ui-and-visual-design.md](08-ui-and-visual-design.md) | Type scale, color tokens, spacing, components, motion |
| [09-accessibility.md](09-accessibility.md) | axe results by rule and page, keyboard, forms, target size, contrast, form-border contrast |
| [10-performance.md](10-performance.md) | Per-page timings, weight, caching, compression, budget |
| [11-security-and-privacy.md](11-security-and-privacy.md) | Headers, CSP, TLS, HTTP redirect gap, cookies and storage, third parties, privacy notice |
| [12-seo-and-sharing.md](12-seo-and-sharing.md) | Indexing, raw vs rendered titles, descriptions, share tags, launch checklist |
| [13-branding-and-theme.md](13-branding-and-theme.md) | Brand layers, logo status, naming, the 162-look theming system and its contrast sweep |
| [14-bilingual-spanish.md](14-bilingual-spanish.md) | Parity table for 19 pages, language persistence, detection, what stays in English |
| [15-methodology-and-limits.md](15-methodology-and-limits.md) | Tools, conditions, definitions, what was not covered, corrections, how to rerun |
| `data/` | Raw JSON and text from every test |
| `evidence/` | Screenshots: full pages, viewport crops, palettes |
| `scripts/` | The test scripts |

## Key numbers

| Measure | Value |
|---|---|
| Pages crawled | 19 (0 broken links, 42 of 42 anchors valid) |
| Console errors / failed requests / horizontal scroll | 0 / 0 / 0 (19 pages x 3 widths) |
| axe accessibility, 38 page states (EN and ES) | 0 serious or critical; 3 moderate best-practice rules |
| Contrast failures, 324 runs across 162 theme looks | 0 |
| Text-field border contrast (needs 3:1) | 1.29 to 2.42:1 |
| Pinned header on a phone | 105 px (12%) to 185 px (22%) of 844 px |
| Home page height | 8,865 px desktop, 14,843 px phone (17.6 screens) |
| Hero video | 1,274 KB of a 1,483 to 1,645 KB page |
| Slow-4G phone: FCP / LCP / layout shift | 2.33 s / 2.70 s / 0 |
| Cache lifetime of every asset | 0 seconds |
| Third-party requests, cookies, stored data | 0 / 0 / 0 |
| Calculator cases tested / with defects | 42 / 7 defect types |
| Spanish vs English lines, 19 pages | identical on every page |

## What was verified that the site says about itself

"No trackers" (true), "54 combinations tested for contrast" (true for each template's main page), security headers (present and strict), Spanish on every page (true), demo dates and weekdays (correct), calculator arithmetic (correct in normal use), insurance guide facts (accurate and appropriately hedged).

## What could not be checked

A real waitlist submission, anything in the product's backend, screen readers, real devices and non-Chromium browsers, the quality of the Spanish, and legal compliance. Details in [15](15-methodology-and-limits.md).
