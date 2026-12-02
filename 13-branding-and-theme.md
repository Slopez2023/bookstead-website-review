# 13. Branding and theme

Questions: is there one recognizable brand, is it applied consistently, does the theming system for agents work, and what is still unfinished? Raw data: [`data/colors.json`](data/colors.json), [`data/personalize-effects.json`](data/personalize-effects.json), [`data/contrast-combos-card.json`](data/contrast-combos-card.json), [`data/contrast-combos-essential.json`](data/contrast-combos-essential.json), [`data/contrast-combos-professional.json`](data/contrast-combos-professional.json). Palette screenshots: [`evidence/palettes/`](evidence/palettes/).

## Verdict

The Bookstead brand is coherent and distinctive on the marketing site (navy, warm paper, one green, Archivo headings, a swoosh wordmark) and carries a clear voice (plain, specific, upfront about limits). The agent-page theming system is a standout: 54 looks per template, all applying correctly, and none failing the automated contrast check. The unfinished parts are explicit: **the logo is provisional**, there are no social share assets, and the browser-bar color is inconsistent.

## Two brand layers

| Layer | Where | Identity |
|---|---|---|
| **Bookstead** (the vendor) | Home, Office, Templates, Security, Founders, What's new, Waitlist | Navy `#0B1A33` + paper `#FBFAF7` / sand `#F1EFE9`, action green `#2C6E5A`, amber status banner `#F5C26B`, Archivo + Public Sans + JetBrains Mono, 4 to 6 px corners |
| **The agent** (the customer's page) | `/demo/card/`, `/demo/essential/`, `/demo/professional/...` | Per-template palettes and font pairs chosen by the agent via Personalize; the Bookstead brand recedes to a footer line "Page built with Bookstead (demo)" |

This split is correct for the product (the agent's page should look like the agent's), and the demos show it. A detail: the two layers use different yellows for status bars (`#F5C26B` amber on the marketing banner, `#FFE58A` pale yellow on the demo notice), which reads as intentional separation.

## Logo and identity assets

| Asset | State |
|---|---|
| Wordmark in header | A bold "B" with an orange swoosh and the word "Bookstead" with "stead" in green; looks finished, but the project says otherwise |
| Favicon | `/brand/bookstead-icon-provisional.svg` (9.7 KB) |
| Apple touch icon | `/brand/bookstead-icon-180-provisional.png` (180 x 180, 11 KB) |
| Status | The What's new entry of Nov 25 says: "The product is now called Bookstead, with a provisional logo while the final one is prepared." |
| Share image (Open Graph) | None (F-16) |
| `favicon.ico` | 404 |
| Browser-bar color (`theme-color`) | Navy on 4 pages, paper on 15, regardless of the page's header color (F-24) |

The name changed on Nov 25, 2026, one week before this review, so naming and logo work is recent and still moving. Practical implication: plan one pass that replaces the logo in all of the places above plus email templates and the demo footers, then removes the word "provisional" from the file names and the What's new note (F-17).

## Voice

Observed consistently on all pages and in both languages: second person ("your office", "you contact the person yourself"); short sentences; concrete nouns; no hype words; limits stated next to claims ("This is an example, not a promise of income or sales", "Prices aren't published yet", "COMING SOON"). The tone suits an audience wary of vendors. One tonal outlier: the persona card for "Licensed agent returning" refers to "MLM recruiting ladders", a pointed statement about parts of the industry. It is on-brand for a "no percentage of your commission" product but may deserve a legal read before launch.

## Consistency of naming

| Concept | Names found | Suggestion |
|---|---|---|
| Entry plan | "Starter" (site), "Card" (URL and raw `<title>`: `/demo/card/`, "Card demo") | Use "Starter" everywhere or rename the URL |
| The product vs the agent's page | "your office" (the back-office app), "your page" (the public page), "template" (the page design) | Consistent and clear; keep |
| Free preview | "demo", "Try the office", "live demo", "Personalize" | Consistent |
| Call to action | "I want to be among the first" everywhere | Consistent; it is also the entire conversion language of the site |
| Product category | "web page and insurance office" (hero), "page and office service" (meta description), "software company" (footer) | Slightly different category words; pick one phrase for the one-line description |

## Personalize: the theming system

On each demo template the Personalize panel offers three independent choices, encoded in the URL as `?palette=1..6&font=1..3&hero=1..3` plus a `sections=` list. 6 x 3 x 3 = **54 looks per template**, 162 in total.

| Template | Palettes (6) | Font pairs (3) | Cover options (3) |
|---|---|---|---|
| Card (Starter) | Harbor, Citrus grove, Coral, Slate, Lagoon night, Sunrise | Manrope + Public Sans, Fraunces + Source Sans, Source Serif + Libre Franklin | With photo, With support image, Text and color only |
| Essential | Bay, Palmetto, Terracotta, Indigo, Mangrove, Gulf | Fraunces + Source Sans, Manrope + Public Sans, Source Serif + Libre Franklin | same |
| Professional | Navy and gold, Forest and brass, Charcoal and champagne, Oxblood and gold, Ink and copper, Ivory and navy | Source Serif + Libre Franklin, Fraunces + Source Sans, Manrope + Public Sans | same |

Verified effects (Essential, default font and cover): palettes 1 to 6 give primary-button colors `#1D4E89`, `#1F6F5C`, `#9C3D25`, `#3D3D9E`, `#A7D7A0` and `#006A80`, and H1 colors white, white, `#2E1F1A`, white, `#F3F8F5` and `#0E2A36`, so the palettes genuinely differ, including both light-on-dark and dark-on-light heroes. Font option N applies both the heading face and the body face (9 of 9 combinations checked). The three cover options produce different pages (the screenshots differ; I compared them as files, not by eye).

Palette names are Florida-flavored (Bay, Palmetto, Gulf, Mangrove, Citrus grove, Sunrise): a nice local touch.

## Contrast sweep of all 162 looks

The claim "54 combinations per template tested for contrast at phone and desktop sizes" (What's new, Nov 23, and office tour tab 01) is testable because the options live in the URL. I loaded every combination of every template at 390 px and 1280 px and ran axe's color-contrast rule on the whole page each time: 3 templates x 54 looks x 2 widths = **324 runs**.

| Template | Viewport width (px) | Looks tested | Looks with contrast violations | Fewest "incomplete" elements | Most "incomplete" elements |
|---|---|---|---|---|---|
| card | 390 | 54 | 0 | 1 | 3 |
| card | 1280 | 54 | 0 | 1 | 4 |
| essential | 390 | 54 | 0 | 1 | 1 |
| essential | 1280 | 54 | 0 | 1 | 5 |
| professional | 390 | 54 | 0 | 1 | 1 |
| professional | 1280 | 54 | 0 | 1 | 3 |

**Result: 0 violations in 324 runs. The claim is verified** for the main page of each template.

What this does and does not prove:
- **Covered:** all body text, headings, buttons and links on the main page of each template, in every look, at both widths.
- **"Incomplete":** axe could not decide 1 to 5 elements per run, because they sit over an image (the "With photo" and "With support image" covers). These need a human check against each cover image.
- **Not covered:** the five sub-pages of the Professional template, hover, focus and error states, the Personalize dialog itself, and the text-field border contrast (which does fail 3:1; see F-23 and file 09).
- An automated "pass" at 4.5:1 can still read as low-contrast to some users; the lowest measured text pair on the marketing site is 4.61:1.

## Brand-related findings

| Item | Finding | Backlog |
|---|---|---|
| Logo provisional | Replace in one coordinated pass | F-17 |
| No share image | Create a 1200 x 630 image and per-page tags | F-16 |
| `theme-color` inconsistent | Match the header color per page | F-24 |
| "Card" vs "Starter" | Pick one name | F-03 |
| No visible company identity | Add who is behind the product | F-22 |

## What to keep

The palette and type pairing; the plain, limit-stating voice; the 54-look Personalize system with its URL-encoded options and Florida-flavored palette names; the strict separation between the vendor brand and the agent's own page.

## Backlog items from this topic

F-16, F-17, F-22, F-24. See [01-priority-backlog.md](01-priority-backlog.md).
