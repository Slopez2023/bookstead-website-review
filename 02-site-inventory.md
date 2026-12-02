# 02. Site inventory

What exists on mybookstead.com, as found by a crawl that followed every internal link from the home page (all 19 pages were reached by following links; no sitemap exists to compare against, see [12-seo-and-sharing.md](12-seo-and-sharing.md)).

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

| Path | `<title>` | H1 | Headings | Links | Visible form fields | Images | Type |
|---|---|---|---|---|---|---|---|
| / | Bookstead: your agency, running | Your web page and your insurance office, connected. | 33 | 19 | 12 | 3 | marketing |
| /office/ | Try the office · Bookstead | Try the office. click anything | 24 | 14 | 0 | 1 | marketing |
| /templates/ | Templates · Bookstead | Two templates, two jobs | 12 | 20 | 0 | 3 | marketing |
| /security/ | Security · Bookstead | Security you can read. | 13 | 12 | 0 | 0 | marketing |
| /founders/ | Founding agents · Bookstead | Ten founding places | 5 | 12 | 0 | 0 | marketing |
| /whats-new/ | What's new · Bookstead | What's new | 8 | 12 | 0 | 0 | marketing |
| /waitlist/ | Launch planned for January 2027 · Bookstead | Launch planned for January 2027 | 1 | 13 | 3 | 0 | marketing |
| /demo/professional/ | Daniel Rivera · Professional demo | A plan for your family's coverage, step by step. | 17 | 23 | 8 | 0 | demo |
| /waitlist/privacy/ | How we use your email · Bookstead | How we use your email | 1 | 13 | 0 | 0 | marketing |
| /demo/essential/ | Daniel Rivera · Essential demo | Which coverage do you want to understand? | 18 | 16 | 8 | 0 | demo |
| /demo/card/ | Daniel Rivera · Starter demo | Daniel Rivera | 10 | 21 | 8 | 0 | demo |
| /demo/professional/guides/ | Guides · Daniel Rivera · Professional demo | Guides library | 2 | 14 | 8 | 0 | demo |
| /demo/professional/calculator/ | Calculator · Daniel Rivera · Professional demo | How much life insurance might you need? | 2 | 14 | 16 | 0 | demo |
| /demo/professional/appointment/ | Appointment · Daniel Rivera · Professional demo | Prepare your appointment | 7 | 15 | 8 | 0 | demo |
| /demo/professional/life/ | Life insurance · Daniel Rivera · Professional demo | Life insurance | 6 | 20 | 8 | 0 | demo |
| /demo/professional/aca/ | ACA Marketplace plans · Daniel Rivera · Professional demo | ACA Marketplace plans | 6 | 20 | 8 | 0 | demo |
| /legal/privacy/ | Privacy notice (example) | Privacy notice (example) | 1 | 4 | 0 | 0 | legal |
| /demo/professional/life/term-vs-permanent/ | Term vs permanent life insurance · Daniel Rivera · Professional demo | Term vs permanent life insurance | 7 | 17 | 8 | 0 | demo |
| /demo/professional/aca/subsidies-and-dates/ | ACA subsidies and dates · Daniel Rivera · Professional demo | ACA subsidies and dates | 7 | 17 | 8 | 0 | demo |

Notes:
- Every page has exactly one `<h1>`, and no page skips a heading level (checked on all 19).
- "Links" counts every `<a href>` including header, footer and repeated calls to action.
- Demo pages carry the fictional agent's own header, so the marketing navigation is absent there; the only route back is the footer link "Page built with Bookstead (demo)".

## Home page resources (first load, desktop)

| Resource | Type | Transfer (KB) | Duration (ms) |
|---|---|---|---|
| /media/hero.webm | video | 1273.6 | 262 |
| /assets/archivo-latin-wdth-normal-DY7AcnAa.woff2 | link | 88.3 | 89 |
| /assets/main-Dz4uVQxH.js | script | 48 | 79 |
| /assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2 | link | 39.8 | 64 |
| /media/hero-poster.webp | video | 36.5 | 38 |
| /assets/SalesRouter-Bb6xGiGR.js | script | 32 | 109 |
| /assets/ui-BzSLES-_.js | script | 31.2 | 89 |
| /assets/LangToggle-yg13AeW6.js | script | 28.3 | 92 |
| /assets/public-sans-latin-wght-normal-DdeTHZLK.woff2 | link | 26.5 | 51 |
| /shots/office-inbox-en.webp | img | 12.3 | 132 |
| /assets/main-Cdi-efnp.css | link | 10.3 | 47 |
| /shots/office-pipeline-en.webp | img | 8.5 | 129 |
| /shots/office-stats-en.webp | img | 6.8 | 130 |
| /assets/ui-DR0qJoA9.css | link | 1 | 73 |
| /assets/shield-check-DvVGzTUD.js | script | 1 | 68 |
| /assets/LangToggle-DeIZFxph.css | link | 0.7 | 95 |

Totals by type (home): video 1,310 KB (2 requests), CSS and fonts 167 KB, JavaScript 141 KB (5 files, brotli), images 28 KB (3 requests). See [10-performance.md](10-performance.md).

## External and special links

| Target | Pages that link to it | Examples |
|---|---|---|
| https://licenseesearch.fldfs.com/ | 10 | /demo/card/, /demo/essential/, /demo/professional/ ... |
| tel:+14075550100 | 10 | /demo/card/, /demo/essential/, /demo/professional/ ... |
| mailto:daniel.rivera@example.com | 10 | /demo/card/, /demo/essential/, /demo/professional/ ... |
| https://wa.me/14075550100 | 10 | /demo/card/, /demo/essential/, /demo/professional/ ... |
| mailto:info@mybookstead.com | 9 | /, /founders/, /legal/privacy/ ... |
| blob: (generated .vcf contact file) | 1 | /demo/card/ |

All 24 links that open a new tab carry `rel="noopener noreferrer"`. The DFS license search (`licenseesearch.fldfs.com`) and the WhatsApp link both responded with HTTP 200 on December 2, 2026. The phone number `(407) 555-0100` and email `daniel.rivera@example.com` are fictional demo values (555-01xx and example.com are reserved for fiction).

## Same-page and cross-page anchors (42 checked)

Every `#hash` link was followed and its target `id` looked up on the destination page. All 42 exist.

| Found on | Link | Target exists |
|---|---|---|
| / | #main | yes |
| / | #plans | yes |
| / | /#numbers | yes |
| / | /security/#responsibility | yes |
| /office/ | #main | yes |
| /office/ | #tour-title | yes |
| /templates/ | #main | yes |
| /security/ | #main | yes |
| /founders/ | #main | yes |
| /whats-new/ | #main | yes |
| /waitlist/ | #main | yes |
| /waitlist/ | /founders/#founder-rules | yes |
| /demo/professional/ | #main | yes |
| /demo/professional/ | #lines | yes |
| /demo/professional/ | #contact | yes |
| /waitlist/privacy/ | #main | yes |
| /demo/essential/ | #main | yes |
| /demo/essential/ | #hero-q | yes |
| /demo/essential/ | #dates | yes |
| /demo/essential/ | #faq | yes |
| /demo/essential/ | #contact | yes |
| /demo/essential/ | #line-life | yes |
| /demo/essential/ | #line-aca | yes |
| /demo/card/ | #main | yes |
| /demo/card/ | #coverage | yes |
| /demo/card/ | #save | yes |
| /demo/card/ | #contact | yes |
| /demo/professional/guides/ | #main | yes |
| /demo/professional/guides/ | #contact | yes |
| /demo/professional/calculator/ | #main | yes |
| /demo/professional/calculator/ | #contact | yes |
| /demo/professional/appointment/ | #main | yes |
| /demo/professional/appointment/ | #contact | yes |
| /demo/professional/appointment/ | #booking | yes |
| /demo/professional/life/ | #main | yes |
| /demo/professional/life/ | #contact | yes |
| /demo/professional/aca/ | #main | yes |
| /demo/professional/aca/ | #contact | yes |
| /demo/professional/life/term-vs-permanent/ | #main | yes |
| /demo/professional/life/term-vs-permanent/ | #contact | yes |
| /demo/professional/aca/subsidies-and-dates/ | #main | yes |
| /demo/professional/aca/subsidies-and-dates/ | #contact | yes |
