# 11. Security and privacy (what is observable from outside)

Scope: the public marketing site and demo pages only. There is no login, no customer data and no backend I could test (the product does not exist yet), so this is a review of **configuration and exposure**, not a penetration test. I sent no attack traffic, probed no hidden paths beyond standard well-known files, and did not submit the waitlist form. Raw evidence: [`data/headers-and-infra.txt`](data/headers-and-infra.txt).

## Verdict

The configuration is unusually strict for a pre-launch site, and it matches what the Security page says. One real gap: **plain `http://` is served instead of being redirected to HTTPS** (F-13). Everything else observed is good or a minor refinement.

## Transport

| Check | Result |
|---|---|
| TLS version | TLS 1.3 (`AEAD-CHACHA20-POLY1305-SHA256`) |
| Certificate | Subject `CN=mybookstead.com`, issuer Google Trust Services (WE1), valid Dec 2, 2026 to Mar 2, 2027 (90-day, auto-managed by the host) |
| HTTP versions | HTTP/2, with HTTP/3 advertised (`alt-svc: h3`) |
| `www.mybookstead.com` | 301 to `https://mybookstead.com/` (good) |
| `http://mybookstead.com/` | **`HTTP/1.1 200 OK` with the page, no redirect.** Same for `http://mybookstead.com/security/` |
| HSTS | `max-age=31536000; includeSubDomains` (1 year). No `preload` directive |

Why the HTTP result matters: browsers ignore an HSTS header delivered over plain HTTP, and the `upgrade-insecure-requests` directive only upgrades sub-resources once a page is already loaded. A first-time visitor following or typing an `http://` link sees an unencrypted page. Risk is low for a brochure site and the exposure ends after the visitor's first HTTPS load (HSTS then applies), but the fix is a single setting ("Always Use HTTPS" at the host) and it will matter once the waitlist and, later, logins are live (F-13).

## Response headers (identical on pages, assets and the 404)

| Header | Value | Assessment |
|---|---|---|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Good |
| `Content-Security-Policy` | `default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests` | Excellent (see below) |
| `X-Frame-Options` | `DENY` | Good (also covered by `frame-ancestors 'none'`) |
| `X-Content-Type-Options` | `nosniff` | Good |
| `Referrer-Policy` | `no-referrer` | Strictest option; fits the privacy claims |
| `Cross-Origin-Opener-Policy` | `same-origin` | Good |
| `Cross-Origin-Resource-Policy` | `same-origin` | Good |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()` | Good; also opts out of FLoC-style cohorts |
| `X-Robots-Tag` | `noindex, nofollow` | Intentional pre-launch; remove at launch (F-15) |
| `Cache-Control` | `public, max-age=0, must-revalidate` on everything | Too strict for static assets (F-14) |
| `NEL` / `Report-To` | Cloudflare Network Error Logging, `success_fraction: 0.0` | See "Third parties" |
| `Server` | `cloudflare` | Normal |

## Content Security Policy, directive by directive

| Directive | Effect | Note |
|---|---|---|
| `default-src 'none'` | Everything not listed below is blocked | Strongest starting point |
| `script-src 'self'` | Only scripts from this origin, no inline scripts, no `eval` | The reason the site contains no third-party scripts |
| `style-src 'self'` | No inline `<style>` blocks | |
| `style-src-attr 'unsafe-inline'` | Inline `style=""` attributes allowed | A deliberate and common trade-off (needed by UI libraries that set styles dynamically). It weakens the policy only for CSS injection, not script injection |
| `img-src 'self' data:`, `font-src 'self'`, `media-src 'self'`, `connect-src 'self'` | Same-origin only | `connect-src 'self'` means page scripts cannot send data anywhere else |
| `form-action 'self'` | Forms can only post to this site | |
| `frame-ancestors 'none'` | Cannot be embedded in a frame | |
| `base-uri 'none'`, `object-src 'none'` | Blocks base-tag and plugin tricks | |
| `manifest-src 'self'` | Allowed, but no manifest exists (404) | Harmless |

One side effect worth knowing: because of this policy, an in-page `<style>` or `blob:` image added by a testing tool or browser extension is blocked, which is why a few of my own measurement attempts had to use inline style attributes instead. It is a sign the policy works.

## Cookies, storage and third parties

| Check | Result |
|---|---|
| Cookies set | None (browser cookie jar empty after browsing 19 pages, using Spanish, and running both calculators) |
| `localStorage`, `sessionStorage` | Empty |
| Third-party hosts contacted | **None.** Every request, on every page and in both languages, goes to `mybookstead.com` (fonts, images and video are self-hosted) |
| Analytics, pixels, chat widgets, maps, ads | None found |
| External links | DFS license search and WhatsApp, both opened only on click in a new tab with `rel="noopener noreferrer"` |
| Browser-generated network error reports | The host adds a Network Error Logging policy (`NEL`, `Report-To` to `a.nel.cloudflare.com`, `success_fraction: 0.0`). With a success fraction of 0 only failures are reported, and reporting is performed by the browser, not by page scripts. It is infrastructure telemetry from the host the privacy notice already names. If "zero third-party requests" is to be literally true, it can be switched off in the host's settings |

The site's claims (`third_party_trackers: 0`, `third_party_requests · 0`, "No trackers") are accurate as observed.

## Well-known files and exposure checks (standard, non-intrusive)

| Path | Result |
|---|---|
| `/.well-known/security.txt` | **Present:** `Contact: mailto:security@mybookstead.com`, `Expires: 2027-11-25`, `Preferred-Languages: en, es`, canonical URL set. Valid and good practice |
| `/robots.txt` | `User-agent: * Allow: /` (note: pages carry `noindex`, so this does not cause indexing) |
| `/sitemap.xml`, `/favicon.ico`, `/manifest.webmanifest`, `/humans.txt`, `/ads.txt` | 404 |
| Unknown path (`/nope/`) | Real HTTP 404 with a branded page; does not reveal framework or server details |
| Directory listings, source maps | Not probed beyond the standard files above |
| Error pages | Do not leak stack traces |

`favicon.ico` returning 404 is normal because the icon is declared in the page head (`/brand/bookstead-icon-provisional.svg`), but some tools and older browsers still request `/favicon.ico` and will log a 404.

## Privacy notice versus what I observed

The waitlist notice (`/waitlist/privacy/`) is short and specific: it names what is kept (email, date, language, the ticked box), the processors (Cloudflare hosting, Resend email), 7-day deletion of unconfirmed emails, an encrypted IP fingerprint deleted after 2 days, an encrypted fingerprint of an unsubscribed address kept to avoid writing again, deletion of the list if Bookstead does not open, and transfer to the company "when [it] is formed".

- **Observed and consistent:** Cloudflare is the host; the form posts same-origin only (`form-action 'self'`); no tracking was found; the form includes an explicit consent checkbox with the exact purpose.
- **Not verifiable:** all retention periods, the encryption of the fingerprints, and Resend's use. These live in the backend.
- **To reconcile:** the notice says the list moves to a company that "will run Bookstead" once formed, while the footer says "Bookstead is a software company" (F-22).
- **Legal basis and rights:** the notice offers deletion and unsubscribe by email or link. If any European or other non-US residents could join, the notice would need to be reviewed against local law; I have not assessed this and it is a question for qualified counsel.

## The Security page claims

The page lists 13 "layers" and six controls (own accounts, per-office isolation, encryption at rest and in transit, write-only provider keys, access log, daily backups). It states plainly that "This describes the service as designed. An independent security review happens before the first office opens. We don't claim SOC 2 or HIPAA certification." That is the right way to word pre-launch security claims. Of the 13 layers, only items touching the public site (separate domains for agent pages and the office, encryption in transit, no trackers, minimal data) can be observed from outside; the rest cannot. See the register in [05](05-truth-and-claims.md).

## Recommendations

1. **F-13:** redirect `http://` to `https://` (301) at the host.
2. Consider adding the `preload` directive and submitting the domain to the HSTS preload list after the redirect is in place and all subdomains used by agent pages are HTTPS-only (note that `includeSubDomains` already applies to any future agent subdomain such as `yourname.mybookstead.com`).
3. Decide whether to disable Network Error Logging, so the "no third party" statement holds without a footnote.
4. Add `/sitemap.xml` and keep `security.txt`'s `Expires` on a calendar (it ends Nov 25, 2027).
5. Before launch, add a rate limit and bot protection to the waitlist endpoint, and test that the honeypot field and consent check are enforced on the server (they are enforced in the page; the backend could not be tested).
6. Publish the independent security review, or a summary of it, when it exists.

## Backlog items from this topic

F-13. Related: F-14 (caching), F-15 (noindex), F-22 (who operates the service). See [01-priority-backlog.md](01-priority-backlog.md).
