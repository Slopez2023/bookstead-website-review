# 12. SEO and link sharing

Two separate questions: (1) will search engines be able to find and describe the site once it launches, and (2) what does a link look like when an agent pastes it into WhatsApp, Facebook, LinkedIn or iMessage. The first is blocked on purpose today; the second matters from the day the site is shown to anyone. Raw data: [`data/pages.json`](data/pages.json), [`data/raw-vs-rendered-head.json`](data/raw-vs-rendered-head.json), [`data/headers-and-infra.txt`](data/headers-and-infra.txt).

## Verdict

Search is **intentionally switched off** and must be switched on at launch (F-15). The page head is sparse: no share tags, no canonical, no language alternates, no structured data, generic descriptions (F-16). The URL structure, heading structure and internal linking are clean, which gives a good base.

## Indexing controls

| Control | Value | Note |
|---|---|---|
| `<meta name="robots">` | `noindex, nofollow` on all 19 pages | Deliberate pre-launch |
| `X-Robots-Tag` header | `noindex, nofollow` on every response, including CSS, JS, fonts, video, and the 404 | Set at the host. **Easy to leave on after launch** because it is independent of the HTML |
| `robots.txt` | `User-agent: *` / `Allow: /` | Does not block crawling; noindex does the blocking. Fine |
| `sitemap.xml` | 404 | Needed at launch |
| Canonical tags | None | |
| `hreflang` | None | |
| Structured data (JSON-LD) | None | |
| Web app manifest | None (allowed by CSP, but absent) | Optional |

At launch: remove both noindex settings, publish a sitemap, and decide which pages should be indexed. A reasonable split is to index Home, Office, Templates, Security, Founders and the Waitlist, and keep the ten demo pages (a fictional agent) out of search with their own noindex so they do not compete with, or be mistaken for, real agent pages.

## Titles and descriptions: raw HTML versus what visitors see

The HTML document is a 1 to 1.2 KB shell for every URL (an empty `<div id="root">` plus a head). The host fills in a per-route `<title>` and description in the raw HTML, and the app then replaces the title after JavaScript runs. Link-preview scrapers (WhatsApp, Facebook, LinkedIn, Slack, iMessage) generally **do not run JavaScript**, so they see the raw version. The two versions differ on 12 of 19 pages:

| Path | Raw HTML `<title>` (what scrapers see) | Rendered `<title>` (what visitors see) |
|---|---|---|
| `/` | Bookstead | Bookstead: your agency, running |
| `/office/` | Try the office · Bookstead | same |
| `/templates/` | Templates · Bookstead | same |
| `/security/` | Security · Bookstead | same |
| `/founders/` | Founding agents · Bookstead | same |
| `/whats-new/` | What's new · Bookstead | same |
| `/waitlist/` | Waiting list · Bookstead | Launch planned for January 2027 · Bookstead |
| `/waitlist/privacy/` | How we use your email · Bookstead | same |
| `/legal/privacy/` | Privacy notice (example) | same |
| `/demo/card/` | Daniel Rivera, insurance agent (Card demo) | Daniel Rivera · Starter demo |
| `/demo/essential/` | Daniel Rivera, insurance agent (Essential demo) | Daniel Rivera · Essential demo |
| `/demo/professional/` | Daniel Rivera, insurance agent (Professional demo) | Daniel Rivera · Professional demo |
| `/demo/professional/guides/` | Client guides · Daniel Rivera (Professional demo) | Guides · Daniel Rivera · Professional demo |
| `/demo/professional/calculator/` | Life insurance needs calculator · Daniel Rivera (Professional demo) | Calculator · Daniel Rivera · Professional demo |
| `/demo/professional/appointment/` | Your appointment · Daniel Rivera (Professional demo) | Appointment · Daniel Rivera · Professional demo |
| `/demo/professional/life/` | Life insurance · Daniel Rivera (Professional demo) | same words, different separators (a bullet versus parentheses) |
| `/demo/professional/aca/` | ACA Marketplace · Daniel Rivera (Professional demo) | ACA Marketplace plans · Daniel Rivera · Professional demo |
| `/demo/professional/life/term-vs-permanent/` | Term vs permanent life · Daniel Rivera (Professional demo) | Term vs permanent life insurance · Daniel Rivera · Professional demo |
| `/demo/professional/aca/subsidies-and-dates/` | ACA subsidies and dates · Daniel Rivera (Professional demo) | ACA subsidies and dates · Daniel Rivera · Professional demo |
| `/security/?lang=es` | Security · Bookstead (English) | Seguridad · Bookstead |

What this means for sharing:
- **The most-shared page, the home page, previews as just "Bookstead"**, with no tagline. The rendered title ("Bookstead: your agency, running") is better and should be the raw one.
- **The waitlist previews as "Waiting list · Bookstead"**, not "Launch planned for January 2027", and not as a call to action.
- **A Spanish link previews in English**, because the host does not know the language from the URL parameter.
- Neither version has an image, so every preview is text-only.

## Meta descriptions

| Group | Pages | Length | Text |
|---|---|---|---|
| Marketing and legal | 9 | 103 characters | "Bookstead: a page and office service for independent insurance agents. Launch planned for January 2027." (identical on every page) |
| Demo | 10 | 85 characters | "Demonstration page with a fictional agent. It doesn't sell insurance or collect data." (identical) |

Problems: identical on every page in each group; short (about 120 to 155 characters is typical for room to describe the page); the marketing description does not mention Florida (F-02); it is English in Spanish view (F-06).

## Title lengths

Range 20 to 68 characters. The longest are on demo pages (up to 68 characters, `Term vs permanent life insurance · Daniel Rivera · Professional demo`), which will be truncated in tabs and search results at roughly 55 to 60 characters. Marketing titles are short and fine.

## Share tags (all missing)

None of `og:title`, `og:description`, `og:image`, `og:url`, `og:type`, `og:locale`, `twitter:card` exists on any page, raw or rendered. The only image-like assets in the head are the favicon (SVG, 9.7 KB) and an Apple touch icon (180 x 180 PNG, 11 KB), both named "provisional".

A complete set for the home page would be, for example: title "Bookstead: your page and your office, for Florida insurance agents", a 130-character description, a 1200 x 630 image, `og:locale` `en_US` with `og:locale:alternate` `es_US`. WhatsApp reads the Open Graph tags and caches the result, so tags should be right before the first widely shared link.

## Language and international

Spanish lives at the same path with `?lang=es`. Search engines generally treat a query-parameter variant as a duplicate. Options at launch: separate paths (`/es/...`) with `hreflang` annotations, or keep the parameter and add `rel="alternate" hreflang` links plus a canonical to the English page. Because the audience is bilingual, Spanish search visibility is a real opportunity. See [14](14-bilingual-spanish.md).

## Structure that helps SEO (already good)

- One `<h1>` per page and no skipped heading levels on all 19 pages; headings are descriptive ("What every plan includes: your office", "Security you can read.").
- Clean, readable, lowercase URLs with trailing slashes (`/demo/professional/aca/subsidies-and-dates/`).
- Real HTTP status codes: 200 for pages, 404 for unknown URLs.
- Every page reachable from the home page by links (19 of 19 crawled); the footer carries consistent links.
- `www` redirects to the apex with a 301. A missing trailing slash redirects with a **307** (temporary); a 301 is the usual choice for a permanent canonical form.
- Fast: DOMContentLoaded 0.24 to 0.44 s ([10](10-performance.md)).
- Client-side rendering: the real page content is produced by JavaScript. Modern search engines render JavaScript, but rendering is slower and less reliable than static HTML, and the other scrapers listed above do not. If organic search matters, pre-rendering the body content of the public pages (or server-rendering them) is worth considering.

## What the pages say to a search engine today

If indexing were enabled tomorrow, the home page would be described as "Bookstead" with the generic 103-character description, no location, and the plain-language topic ("insurance agents") only in that description. There is no local signal (Florida, Orlando, Central Florida) in the title, description or headings of the marketing pages.

## Recommended launch checklist

1. Remove both noindex settings (meta tag and `X-Robots-Tag`), confirm with `curl -I`.
2. Publish `sitemap.xml`; submit in Search Console; verify the domain.
3. Write a unique title and 120-155 character description per public page, in both languages, and put them in the raw HTML.
4. Add Open Graph and Twitter tags with a 1200 x 630 image per page (or one shared image).
5. Add a canonical tag per page and `hreflang` for English and Spanish.
6. Keep demo pages `noindex`.
7. Add `LocalBusiness`-style or `Organization` structured data once the company and place are known (F-22).
8. Change 307 to 301 for the trailing-slash redirect.

## Backlog items from this topic

F-15, F-16, F-06. See [01-priority-backlog.md](01-priority-backlog.md).
