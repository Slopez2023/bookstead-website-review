# 10. Performance

Method: Chromium (headless) on a fast desktop connection for per-page timings, a separate emulated slow-4G phone run for the home page, and `curl` for header, caching and compression checks. Raw data: [`data/pages.json`](data/pages.json), [`data/headers-and-infra.txt`](data/headers-and-infra.txt).

## Summary

The site is fast on a good connection (every page finishes loading in 0.24 to 0.44 s) and light everywhere except one asset: the hero video. The real performance problems are not speed on a good connection but (1) the weight of the home page on a weak mobile connection and (2) **no browser caching of any asset**.

## Per-page timings (desktop, cold cache)

| Page | TTFB (ms) | DOMContentLoaded (ms) | Load (ms) | Total transfer (KB) | Requests | Protocol |
|---|---|---|---|---|---|---|
| / | 164 | 308 | 308 | 1644.8 | 16 | h2 |
| /office/ | 117 | 332 | 332 | 315.5 | 12 | h2 |
| /templates/ | 171 | 413 | 415 | 421.6 | 14 | h2 |
| /security/ | 159 | 377 | 378 | 307.0 | 11 | h2 |
| /founders/ | 254 | 420 | 421 | 306.9 | 11 | h2 |
| /whats-new/ | 165 | 398 | 399 | 306.9 | 11 | h2 |
| /waitlist/ | 136 | 367 | 367 | 307.2 | 11 | h2 |
| /demo/professional/ | 218 | 374 | 374 | 218.8 | 9 | h2 |
| /waitlist/privacy/ | 129 | 326 | 326 | 307.0 | 11 | h2 |
| /demo/essential/ | 211 | 389 | 389 | 204.6 | 9 | h2 |
| /demo/card/ | 199 | 339 | 340 | 190.9 | 9 | h2 |
| /demo/professional/guides/ | 126 | 239 | 239 | 218.9 | 9 | h2 |
| /demo/professional/calculator/ | 137 | 260 | 260 | 218.9 | 9 | h2 |
| /demo/professional/appointment/ | 214 | 363 | 364 | 218.9 | 9 | h2 |
| /demo/professional/life/ | 213 | 354 | 354 | 218.9 | 9 | h2 |
| /demo/professional/aca/ | 267 | 444 | 444 | 218.9 | 9 | h2 |
| /legal/privacy/ | 202 | 393 | 393 | 275.4 | 10 | h2 |
| /demo/professional/life/term-vs-permanent/ | 215 | 403 | 405 | 218.7 | 9 | h2 |
| /demo/professional/aca/subsidies-and-dates/ | 134 | 294 | 294 | 218.9 | 9 | h2 |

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
