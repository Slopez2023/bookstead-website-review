# 01. Priority backlog

All 24 findings in one place, each with the evidence, the fix, and a "done when" test so it can be handed to a developer or copywriter and checked off.

**Severity:** High = costs sign-ups or gives users wrong information. Medium = real friction or risk, worth fixing before launch. Low = polish. Launch = no effect today, must be done on launch day.
**Effort:** S = under a day, M = a few days, L = a week or more. Effort is my estimate for someone who knows the codebase; I have not seen the source.

## Summary table

| ID | Severity | Area | Finding | Effort | Detail file |
|---|---|---|---|---|---|
| F-01 | High | Conversion | No product price anywhere; both calculators depend on one | S-M | [06](06-ux-and-conversion.md) |
| F-02 | High | Conversion | "Florida" absent from hero/title/description; waitlist captures only an email | S | [06](06-ux-and-conversion.md) |
| F-11 | High | Correctness | Life-need calculator drops the decimal point (100x error) | S | [04](04-calculators-test-log.md) |
| F-22 | Medium | Trust | No named company, people or location; footer says "software company" while the privacy notice says the company is not yet formed | S | [06](06-ux-and-conversion.md) |
| F-03 | Medium | Conversion | Four offers; "Connect" missing from the plans page; Professional is prominent but unavailable | S | [06](06-ux-and-conversion.md) |
| F-04 | Medium | Demo | Money tab locked; demo form button disabled and unlabeled | M | [03](03-logic-and-flow.md) |
| F-05 | Medium | Comprehension | Developer-style panels for a non-technical audience | M | [06](06-ux-and-conversion.md) |
| F-06 | Medium | Bilingual | Spanish never auto-detected; meta description stays English in Spanish view | S | [14](14-bilingual-spanish.md) |
| F-07 | Medium | Mobile | Pinned header takes 12% to 22% of the phone screen | S | [07](07-mobile-experience.md) |
| F-08 | Medium | Mobile | Home page is 17.6 phone screens; calculator result is 200-800 px below the inputs | M | [07](07-mobile-experience.md) |
| F-09 | Medium | Speed | 1.27 MB autoplay video is 77-86% of home page weight; LCP 2.70 s on slow 4G | S | [10](10-performance.md) |
| F-10 | Medium | Navigation | Back button returns to the top of the page | S | [03](03-logic-and-flow.md) |
| F-12 | Medium | Correctness | Calculator input handling: wrong error messages, over-100% accepted, silent caps and sign changes | S | [04](04-calculators-test-log.md) |
| F-13 | Medium | Security | `http://` serves the site with no redirect to HTTPS | S | [11](11-security-and-privacy.md) |
| F-14 | Medium | Speed | Every asset has `max-age=0`, including hashed files and the video | S | [10](10-performance.md) |
| F-16 | Medium | Sharing | No share tags; 12 of 19 raw titles differ from rendered titles; generic descriptions | S | [12](12-seo-and-sharing.md) |
| F-17 | Medium | Brand | Logo is provisional | M | [13](13-branding-and-theme.md) |
| F-15 | Launch | Search | `noindex` (meta and header) on every page; no sitemap | S | [12](12-seo-and-sharing.md) |
| F-23 | Medium | Access | Text-field borders are 1.3 to 2.4:1 against their background (WCAG asks for 3:1), including the waitlist email field | S | [09](09-accessibility.md) |
| F-24 | Low | Brand | Browser-bar color (`theme-color`) is paper on 15 pages, including pages with navy or fully dark headers | S | [08](08-ui-and-visual-design.md) |
| F-18 | Low | Content | What's new entries are out of date order | S | [05](05-truth-and-claims.md) |
| F-19 | Low | Truth | Claims to prove or qualify; one ambiguity about founding places | S | [05](05-truth-and-claims.md) |
| F-20 | Low | Access | Menu ignores Esc; focus not moved on route change; landmark nesting | S | [09](09-accessibility.md) |
| F-21 | Low | Access | 12 px banner text; footer links and radios under 24 px on phones | S | [09](09-accessibility.md) |

Relationship to the earlier HTML summary report: its findings 1-15 map to F-01, F-02, F-03... in a different order; this backlog adds F-11, F-12, F-13, F-14 and the Spanish items, which came out of deeper testing after that report, and it **retires one concern**: the "54 combinations tested for contrast" claim is now verified (see F-19 and file 13).

---

## F-01. No product price anywhere (High)

**Evidence.** A search for any dollar amount in the product copy on Home, Templates and Founders found none. "Prices aren't published yet." appears in five places (home plan table setup row, home comparison panel, home Connect card, Templates Starter card, Templates Essential card). The commission calculator requires the field "What you pay per month for your office ($)" with the hint "The monthly price of your plan." The plan-comparison calculator totals what the visitor pays today ($85 for Starter, $95 for Essential in the test) and then always ends at "Prices aren't published yet." The waitlist offers "the founding monthly price for their first 12 months" without a figure. See [04](04-calculators-test-log.md), [06](06-ux-and-conversion.md).

**Why it matters.** The site's central argument is "a flat fee instead of a share of your commission". A flat fee of unknown size cannot be compared with anything, and the site's own tools ask the visitor to invent it.

**Fix.** Decide how to show price: a figure, a ceiling ("under $X a month"), or a range. If it truly cannot be shown, pre-fill the calculators with a clearly labelled example price, and state when prices will be announced. Hide the plan-comparison block until it can finish.

**Done when.** Every plan card shows a price or a dated statement of when it will; neither calculator asks the visitor for a number the site has not given.

## F-02. Florida is not stated where visitors decide; waitlist asks for too little (High)

**Evidence.** "Florida", "FL" or "DFS" appears 4 times on the home page, all below the first screen. It is absent from the hero, the `<title>` ("Bookstead: your agency, running") and the meta description. The waitlist page says "Bookstead may open first in some states; we'll tell you which", implying other states, while the product copy is Florida-specific (DFS license check, Florida Marketplace, an Orlando-based demo agent, Security page "Keeping their Florida license"). The waitlist collects an email and one consent box only (plus an invisible spam trap). The Founders page promises "We review each application and check your license on the DFS public search." See [06](06-ux-and-conversion.md).

**Fix.** Put "for Florida-licensed agents" in the hero sub-line, `<title>` and description. Add optional waitlist fields: state of license, lines sold (Life, ACA, both), preferred language. Rewrite the "some states" sentence to match the real plan.

**Done when.** A visitor from another state learns within the first screen that the product is Florida-only (or sees the expansion plan); the waitlist captures enough to prioritize the ten founding places.

## F-03. Four offers, partly hidden (Medium)

**Evidence.** Home shows Starter, Essential, "Already have your page? Connect" and "Professional, coming later" plus Extras. The Templates page lists Starter, Essential and Professional but **not Connect** (checked: the word does not appear). The Professional demo is the most developed demo (multi-page, guides, calculator, appointment) while its banner says "isn't for sale yet. It has no date or price", and the home page has a primary-style button "See the demo of the Professional plan". See [06](06-ux-and-conversion.md).

**Fix.** Show Connect on Templates. Label the Professional button as a preview, and place it after the two available plans.

**Done when.** Every page that lists plans lists the same set; a visitor cannot mistake Professional for something purchasable.

## F-04. The demo stops short of what agents care about (Medium)

**Evidence.** In the office demo the Money tab is locked: "Only the office owner sees money and commissions. They stay hidden in this demo." Commissions are a headline benefit. Every demo page's form ends in one `disabled` button labelled "Demo form" (`type="button"`); nothing can be submitted and the label tells no one what it is. The core promise "each form on your page arrives directly in your office" is shown in a diagram and a screenshot but cannot be tried from the demo page itself. What does work: Inbox, Pipeline, Documents, Indicators, a contact record with timeline and consent by channel, tour tabs 01-04, five persona cards (Independent, Captive, Licensed on pause, Risk-conscious, and the default Agency/IMO), the export tab, the calendar day/time selection (answers "Demo: this calendar is not connected. No appointment is made."), and the Personalize panel. See [03](03-logic-and-flow.md).

**Fix.** Show a fictional commission statement in the Money tab. Enable the demo form's button; on press, add a row to the demo inbox and say so ("In the live product this lands in Daniel's inbox").

**Done when.** A visitor can send the demo form and see it appear in the demo office; Money shows sample data.

## F-05. Developer-style panels for a non-technical audience (Medium)

**Evidence.** Home: `POST /contact · lang=es`, a JSON block `contact.json` with `"office": "dr-0001"` and `"visible_to": "owner"`, and an `agent-office.config.yaml` listing. Security: 13 monospace tags such as `provider_keys: encrypted per office · write-only`. Roughly 175 words on the home page are set in the monospace face. The site's own personas include "Independent (WhatsApp & Excel)". These panels stay English in Spanish view. See [06](06-ux-and-conversion.md), [14](14-bilingual-spanish.md).

**Fix.** Replace with a plain-language diagram (client fills in your form; you see who agreed to be contacted; you follow up). Keep the technical version in an optional "for the curious" fold-out.

**Done when.** The main explanation of how a contact travels contains no code syntax; Spanish view has no English labels.

## F-06. Spanish is not auto-detected; meta description stays English (Medium)

**Evidence.** Browser set to `es-US` or `es-MX`: the site opens in English. Language is held only in `?lang=es`; opening `/security/` without the parameter after using Spanish returns English; nothing is stored in cookies or storage. The `<meta name="description">` is identical to the English one on all 19 pages in Spanish view. See [14](14-bilingual-spanish.md).

**Fix.** Offer a one-line language prompt (or switch) based on the browser's language, with no cookie needed. Serve a Spanish description when the Spanish view is requested.

**Done when.** A browser set to Spanish shows Spanish (or a visible prompt) on first visit; Spanish pages have Spanish descriptions.

## F-07. Pinned header covers 12% to 22% of the phone screen (Medium)

**Evidence.** Measured on a 390 x 844 phone: 105 px (12%) on Home, Templates, Security, Founders, What's new and Waitlist; 133 px (16%) on the Starter and Essential demos; 153 px (18%) on the office demo; 185 px (22%) on Professional demo pages. See the per-page table in [07](07-mobile-experience.md).

**Fix.** Pin only the navigation (about 56 px); let banners scroll away.

**Done when.** The pinned area is 64 px or less on every page at 390 px wide.

## F-08. The home page is 17.6 phone screens; the calculator result is far from its inputs (Medium)

**Evidence.** 14,843 px tall on a phone. The comparison tool's inputs are at 7,069-7,673 px and its result at about 7,880 px. About 1,480 words and 5 identical calls to action. See [07](07-mobile-experience.md).

Section order also works against the visitor: the comparison tool (section 4 of 9) asks them to choose Starter or Essential before the plans themselves are explained (section 5).

**Fix.** Pin a slim result bar while typing (phones), add a short jump list under the hero, consider moving the calculators to their own pages.

**Done when.** On a phone, the answer is visible without scrolling while the visitor edits any calculator field.

## F-09. Hero video weighs 1.27 MB and autoplays everywhere (Medium)

**Evidence.** `hero.webm` is 1,274 KB of the home page's 1,483-1,645 KB. Emulated slow-4G phone: first contentful paint 2.33 s, largest contentful paint 2.70 s (target 2.5 s). Reduced-motion users correctly get no video. A 36 KB poster already exists. See [10](10-performance.md).

**Fix.** Use the poster on narrow screens and when `Save-Data` is set, or compress the video below 400 KB.

**Done when.** Home page transfer on a phone is under 400 KB and LCP on the slow-4G profile is under 2.5 s.

## F-10. Back button loses the scroll position (Medium)

**Evidence.** From the home page scrolled to 3,000 px, opening Security then pressing Back returned to scroll position 0. On a page that is 8,865 px (desktop) to 14,843 px (phone) tall, a visitor who opens a demo and comes back loses their place. See [03](03-logic-and-flow.md).

**Fix.** Enable scroll restoration in the router.

**Done when.** Back returns to the same scroll position on Home and Templates.

## F-11. Life-need calculator drops the decimal point (High)

**Evidence.** Income `60000.50`, years `10`, mortgage `200000` shows **$240,202,000** (expected about $800,000). The decimal point is stripped (60000.50 becomes 6,000,050) and years is silently capped at 40. The commission calculator parses decimals correctly, so two parsers are in use. This calculator is part of the Professional template that agents' clients would use, and it produces a financial estimate. See [04](04-calculators-test-log.md) (defect C-1).

**Fix.** Use one shared number parser. Reject or round inputs with a visible message; never alter them silently.

**Done when.** `60000.50` yields the same result as `60000.5`; inputs outside range show a message instead of being capped.

## F-12. Calculator input handling (Medium)

**Evidence.** From [04](04-calculators-test-log.md): `1.200,50` gets "Enter a number greater than 0."; 40-digit and 12-digit values get the same wrong message; own-contract commission of 150% is accepted and increases the "saving"; `1e3` becomes 13; minus signs are dropped silently; years above 40 are capped silently; no upper limit on life-need inputs ($41 trillion displayed).

**Fix.** Message per cause ("use a period for decimals", "too large", "cannot exceed 100%"). Warn instead of altering.

**Done when.** Each invalid input produces a message that names the real problem, and no input is changed without telling the visitor.

## F-13. `http://` is served, not redirected (Medium)

**Evidence.** `curl -I http://mybookstead.com/` returns `HTTP/1.1 200 OK` with the page; `http://mybookstead.com/security/` returns 200 too. There is no 301 to HTTPS. The site sends an HSTS header, but browsers ignore HSTS received over plain HTTP, so a first-time visitor who types or follows an `http://` link is on an unencrypted page until some later HTTPS visit. `upgrade-insecure-requests` upgrades sub-resources only. See [11](11-security-and-privacy.md).

**Fix.** Turn on "Always Use HTTPS" in Cloudflare (or an equivalent 301 rule). Consider HSTS preload once stable.

**Done when.** `curl -I http://mybookstead.com/` returns 301 with `Location: https://mybookstead.com/`.

## F-14. No browser caching (Medium)

**Evidence.** All assets, including filenames containing content hashes and the 1.27 MB video, return `cache-control: public, max-age=0, must-revalidate`. See [10](10-performance.md).

**Fix.** Hashed assets: `public, max-age=31536000, immutable`. Media: at least 30 days.

**Done when.** A repeat visit makes no network request for hashed JS, CSS and fonts.

## F-15. Search engines are blocked; no sitemap (Launch)

**Evidence.** `<meta name="robots" content="noindex, nofollow">` on all 19 pages and `x-robots-tag: noindex, nofollow` on every response, including assets and the 404 page. `robots.txt` says `Allow: /` and `/sitemap.xml` returns 404. See [12](12-seo-and-sharing.md).

**Fix on launch day.** Remove both noindex settings (the header is set at the host, separate from the page), publish `sitemap.xml`, and keep demo pages `noindex` if they should not appear in search.

**Done when.** A page fetched with `curl -I` has no `x-robots-tag`, and the home page is accepted by Search Console.

## F-16. Share previews and head tags (Medium)

**Evidence.** No Open Graph, Twitter card, canonical, hreflang or structured data on any page. Raw-HTML titles differ from rendered titles on 12 of 19 pages (for example home: raw `Bookstead`, rendered `Bookstead: your agency, running`; waitlist: raw `Waiting list · Bookstead`). Nine pages share one 103-character description; ten demo pages share another (85 characters). Longest title is 68 characters. See [12](12-seo-and-sharing.md).

**Fix.** Add og:title, og:description, og:image (1200 x 630), og:url and `twitter:card` to the per-page head, and align raw and rendered titles.

**Done when.** The Facebook Sharing Debugger and WhatsApp show a correct title, description and image for each public page.

## F-17. The logo is provisional (Medium)

**Evidence.** Icon files are named `bookstead-icon-provisional.svg` and `bookstead-icon-180-provisional.png`; the What's new entry for Nov 25 says "with a provisional logo while the final one is prepared". See [13](13-branding-and-theme.md).

**Fix.** Plan the swap in one pass: header, favicon, Apple touch icon, share image, demo footers, email templates.

**Done when.** No file or text on the site contains the word "provisional".

## F-18. What's new is out of order (Low)

**Evidence.** Entry dates in page order: Nov 23, 23, 23, **25**, 23, 21, 18.

**Fix.** Sort newest first.

## F-19. Claims to prove or qualify (Low)

**Evidence and status** (full register in [05](05-truth-and-claims.md)):
- Verified now: "54 combinations per template tested for contrast" (324 runs, 0 violations on each template's main page), "no trackers" (first-party requests only, no cookies or storage), TLS and security headers as stated.
- Cannot be checked from outside: the 13 security layers, cross-office attack tests, backups, deletion timings. The Security page already says it "describes the service as designed" and that an independent review comes before the first office opens. Keep that wording until then.
- Hero line "keep 100% of your commissions" is true of Bookstead's share; for an agent under an agency it needs their own carrier contracts, which the calculator's footnote mentions far below. A short qualifier in the hero would prevent a misreading.
- Ambiguity: the waitlist says people are told "in the order they confirmed their email", and Founders says "Your place is taken with your first payment". Both can be true, but a reader may take the first to mean a queue position is held. State plainly that being first on the list gives first notice only.

## F-20. Keyboard and screen-reader rough edges (Low)

**Evidence.** Esc does not close the phone menu; after in-app navigation, focus lands on the app container rather than the new heading; `<aside>` nested in `<main>` on 14 pages; content outside landmarks on 22 page views; two same-labelled sections on Templates; `/legal/privacy/` has no skip link or header. See [09](09-accessibility.md).

## F-21. Small text and small targets (Low)

**Evidence.** The launch banner message is 12 px; 67 text elements on the phone home page are under 13 px; plan radio buttons are 16 x 16 px and three footer links are 16-20 px tall on phones. See [07](07-mobile-experience.md), [09](09-accessibility.md).

## F-22. The site never says who is behind Bookstead (Medium)

**Evidence.** A search of all main pages for a company name, legal suffix (LLC, Inc., Corp), team, founder, location or street address found none. The navigation has no About or Team page. The Founders page speaks of "the people building it" without naming them. The footer states "Bookstead is a software company", while the waitlist privacy notice says "When the company that will run Bookstead is formed, the list moves to it", which means no company exists yet. The only contact is `info@mybookstead.com` (and `security@mybookstead.com` in `security.txt`). See [06](06-ux-and-conversion.md).

**Why it matters.** The audience is licensed insurance agents, who work in a regulated trade and are warned about scams and unvetted vendors. Being asked to hand over an email now, and money and client data later, to an unnamed party is a hurdle. It is also worth reconciling the two statements about the company's existence.

**Fix.** Add a short "Who is building this" section or page: names (or at least first names and roles), the state or city, relevant experience in insurance or software, and the legal entity once formed. Align the footer and privacy notice wording ("is being formed" or "will be operated by...").

**Done when.** A visitor can tell within one click who is behind the product, where they are based, and how to reach a person.

## F-23. Form-field borders are too faint (Medium)

**Evidence.** Measured border-to-background contrast: waitlist email field 1.32:1; Essential demo fields 1.29:1; Professional demo fields 1.41:1; Home calculator fields 2.19:1 and 2.42:1. WCAG 2.2 criterion 1.4.11 (Non-text Contrast, level AA) asks for 3:1 where the border is what identifies the control. The fill is within 1.0 to 1.15:1 of its surroundings, so the border is the only cue. Table in [09](09-accessibility.md).

**Why it matters.** The waitlist email field is the single conversion point. People with low vision, or anyone using a phone in sunlight, may not see where to type.

**Fix.** Raise field borders to 3:1 or more against the surrounding color (a mid-gray such as `#767676` is 4.5:1 on white); apply through one shared token so all 54 template looks inherit it.

**Done when.** A contrast check of each field's border against its background returns at least 3:1 on every page and template look.

## F-24. Browser-bar color does not match the page (Low)

**Evidence.** `<meta name="theme-color">` is `#0B1A33` (navy) on `/`, `/security/`, `/waitlist/`, `/waitlist/privacy/`, and `#FBFAF7` (paper) on the other 15 pages. `/office/`, `/templates/`, `/founders/` and `/whats-new/` have a navy header, and the Professional demo pages are dark throughout, so on phones that tint the browser bar the page header and the bar clash.

**Fix.** Set `theme-color` to the header color per page (or per template, following the chosen palette in the demos).

**Done when.** Browser bar color matches the header on every page on Android Chrome.
