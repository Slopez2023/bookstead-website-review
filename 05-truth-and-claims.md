# 05. Truth and claims

Every checkable claim on the main pages, grouped by what kind of evidence is possible. Pre-launch, many claims describe a product that does not exist yet; those cannot be proven and the site mostly words them honestly ("as designed", "planned", "demo"). This file separates **what I verified**, **what is consistent but unverifiable from outside**, and **what is worth rewording**.

Verdict key: **Verified** = I tested it myself. **Consistent** = same on every page where it appears, no way to test. **Unverifiable** = a claim about internals, operations or the future. **Reword** = true but likely to be misread.

## 1. Claims I could test, and the result

| # | Claim | Where | Test | Verdict |
|---|---|---|---|---|
| 1 | "54 combinations per template tested for contrast at phone and desktop sizes" | What's new, Nov 23; Office tour tab 01 ("6 palettes, 3 font combinations and 3 covers, all contrast-tested") | Loaded every combination (6 palettes x 3 font pairs x 3 covers = 54) of all three templates at 390 px and 1280 px, 324 runs, axe contrast rule | **Verified** for each template's main page: 0 violations in 324 runs. Caveats: only the first page of each template was swept, hover/focus/error states were not, and 1-5 elements per run sit on images and need a human look ([13](13-branding-and-theme.md)) |
| 2 | "No trackers", `third_party_trackers: 0`, `third_party_requests · 0`, "No trackers or third-party ads" | Home, Security, Templates, Office tab 03 | Recorded every network request on all pages; read cookies, localStorage and sessionStorage after use | **Verified.** All requests go to `mybookstead.com`; no cookies; storage empty; CSP `default-src 'none'` allows only same-origin. Nuance: the host's response headers include a Network Error Logging policy (`nel`, `report-to` to Cloudflare), which lets browsers report failed loads to Cloudflare. It is not a tracker, but it is a request to a third party by the browser; see [11](11-security-and-privacy.md) |
| 3 | "Fast pages with no tracking" | Templates | Loaded all pages | **Verified** for the demo pages: 190-220 KB, DOMContentLoaded 0.24-0.44 s |
| 4 | "License with a link to the Florida DFS search" | Home, Templates, demos | Followed the link | **Verified:** `https://licenseesearch.fldfs.com/` returns 200 and opens in a new tab with `rel="noopener noreferrer"` |
| 5 | "Page built with Bookstead (demo)", "Demo: fictional agent. This page doesn't sell insurance or collect data." | All demo pages | Read and tested the forms | **Verified:** forms are disabled; license `DEMO-000000`, NPN `0000000`, phone `555-0100`, email `example.com` are all fictional |
| 6 | "Launch planned for January 2027 · we are not taking orders yet" | Banner, waitlist, privacy, Founders, meta description | Compared across pages | **Consistent** on every page, including the meta description |
| 7 | "We use Cloudflare to host the site" | Waitlist privacy | Response headers | **Verified:** `server: cloudflare`, `cf-ray` present |
| 8 | Security headers present | Security page implies a hardened setup | Fetched headers | **Verified:** HSTS (1 year, includeSubDomains), strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, COOP/CORP same-origin, restrictive Permissions-Policy. One gap: no redirect from `http://` (F-13) |
| 9 | Demo calendar days and weekdays | Professional, Essential demos | Compared with today's date (Wed, Dec 2, 2026) | **Verified:** Thu Dec 3, Fri Dec 4, Mon Dec 7, Tue Dec 8, Wed Dec 9; weekend skipped |
| 10 | Calculator results | Home, Professional demo | Hand-checked 6 baseline cases | **Verified** correct in normal use; defects at the edges ([04](04-calculators-test-log.md)) |
| 11 | "Both languages on every page" / "the same depth in Spanish" | Home, Templates, Office | Compared 19 pages line by line | **Verified:** identical structure and line counts, translated titles and headings ([14](14-bilingual-spanish.md)) |
| 12 | "Starter: Life only; Health (ACA) from Essential" | Home, Templates | Compared | **Consistent** |
| 13 | "No percentage of your commissions", "Bookstead takes 0%", `commission_kept_by_us: 0%`, "No charge per lead or per policy" | Home, Security, Templates | Compared | **Consistent** on all three pages |

## 2. Insurance and regulatory content (demo guide pages)

I checked the educational text on `/demo/professional/aca/subsidies-and-dates/`, `/demo/professional/life/term-vs-permanent/`, `/demo/essential/` and the guides against widely published, stable facts. I did **not** check anything against state regulations, and nothing here is legal or compliance advice.

| Statement on the site | Assessment |
|---|---|
| "The premium tax credit lowers what you pay each month... reconciled with your real income when you file taxes" | Accurate |
| "Cost-sharing reductions... only available on Silver plans" | Accurate |
| "Open Enrollment... usually starts November 1; check the end date for this year on HealthCare.gov, since it can change" | Accurate and appropriately hedged; the site deliberately gives no end date |
| "Outside Open Enrollment, a qualifying life event... usually gives you 60 days to enroll" | Accurate as a general rule (the usual window is 60 days) |
| "Enrolling with a licensed agent doesn't change the price of the plan" | Generally accurate for Marketplace plans |
| "I'm a licensed agent, not the government or HealthCare.gov. The Marketplace decides eligibility and amounts." | Good disclosure |
| Term vs permanent: term covers a set number of years; whole life has fixed premiums and guaranteed cash value; universal life is flexible; indexed universal life credits interest by an index "with limits; its illustrations are not guaranteed" | Accurate; the illustration warning is the right one |
| "Life insurance has no enrollment period: you can apply any time of the year" | Accurate |
| "Dates are checked each year. Last review: November 23, 2026 (demo)." | Consistent with the What's new entry of the same date. It is a demo value; a real page needs a real review date and a process |
| Consent text: "Consent is not a condition of buying anything. You can withdraw it at any time." plus "message and data rates may apply; reply STOP to opt out" | The right kind of language for text-message consent in the US. Whether it satisfies the exact requirements for Bookstead's agents is a question for qualified counsel |

Positive pattern worth keeping: the copy repeatedly states limits ("The carrier sets the final price and approval after its own review", "Final terms and approval depend on the insurer", "Please don't include your Social Security number or health details", "This is an example, not a promise of income or sales").

## 3. Claims that are consistent but cannot be tested from outside

These describe how the product will work. They cannot be proven before launch; none contradicts another.

| Claim | Where | Note |
|---|---|---|
| One isolated office per agent; every request checked against the office code | Home, Security | The Security page states "This describes the service as designed. An independent security review happens before the first office opens." |
| Encryption at rest and in transit; provider keys encrypted per office and "write-only" | Security | In transit is observable (TLS 1.3); at rest is not |
| Daily backups; closing an office deletes data and backups | Security | Retention period not stated |
| "Cross-office attack tests before each release", "Written incident plan", "13 layers" | Security | Not checkable |
| 90 days to export after cancelling; "Your page address redirects for 90 days" | Home, Security, Office tab 04 | The redirect promise appears only in the office tour (tab 04), not on Home or Security; worth stating once, consistently |
| "We don't claim SOC 2 or HIPAA certification" | Security | Honest and specific |
| Waitlist data: unconfirmed emails deleted after 7 days; IP stored only as an encrypted fingerprint for 2 days; unsubscribed addresses kept only as an encrypted fingerprint; list deleted if Bookstead does not open; transferred to the future operating company | Waitlist privacy | Not checkable; clearly written. Resend is named as the email sender |
| "10 of 10 places open" | Founders | A static or live counter; cannot be verified |
| Founding price for 12 months, then list price | Founders, Waitlist | No price anywhere (F-01) |

## 4. Wording to adjust

1. **"keep 100% of your commissions" (hero).** True of Bookstead's share, which is 0%. It reads as if the agent keeps all commission from every sale. An agent working through an agency or IMO is paid by that agency; keeping 100% requires direct carrier contracts, which the calculator's footnote does acknowledge ("Your level with your own contracts... can be lower than an agency's") but only far below the hero. Suggested qualifier in the hero sub-line: "Bookstead takes none of your commission." (F-19)
2. **Waitlist order versus founding places.** Waitlist: "When we open, we tell those on the list first, in the order they confirmed their email." Founders: "Your place is taken with your first payment. There are 10 in total." Both can be true. A reader may infer that confirming first holds a place. Say "Being first on the list gives you first notice; places are taken by first payment." (F-19)
3. **"Bookstead may open first in some states."** Contradicts the otherwise Florida-specific product copy; see F-02.
4. **What's new, dates out of order.** Nov 23, 23, 23, 25, 23, 21, 18. A reader checking progress may think an entry is mis-dated. (F-18)

## 5. Questions to ask the site owner

1. What will the price (or price range) be, and when will it be published?
2. Is the product Florida-only at launch? Which other states, if any, and when?
3. Who will review the Spanish consent and notice texts?
4. Is the Professional plan a real roadmap item? If so, what is the earliest date?
5. What process produces the "last reviewed" dates on the guide pages once agents have live pages?
6. Which of the 13 security layers will be independently verified before launch, and will the report be public?

## Backlog items from this topic

F-18, F-19. See [01-priority-backlog.md](01-priority-backlog.md).
