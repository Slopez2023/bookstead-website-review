# 07. Mobile experience

Measured at 390 x 844 (phone, touch emulation), 768 x 1024 (tablet) and 1280 x 800 (desktop). Raw per-page data: [`data/pages.json`](data/pages.json).

## Headline numbers

- **No page scrolls sideways at any of the three widths** (19 pages x 3 widths, `scrollWidth` never exceeded the viewport). That is a clean result.
- **The pinned header takes 105 px (12%) of the phone screen on Home, Templates, Security, Founders, What's new and the Waitlist pages, 133 px (16%) on the Starter and Essential demos, 153 px (18%) on the office demo and 185 px (22%) on every Professional demo page.** It is made of stacked bars: the yellow launch banner (two lines on a phone), the demo notice(s), and the navigation. All of them stay stuck while scrolling. The only page with no pinned header is `/legal/privacy/`.
- **The home page is 14,843 px tall on a phone: 17.6 screens.** On desktop it is 8,865 px. The two calculators sit at roughly 7,070 to 7,900 px.
- 12 px is the smallest text size and it carries the launch banner on phones ("we are not taking orders yet"). On the phone home page 67 text elements are under 13 px.

## Per-page table

| Page | Phone height (px) | Phone screens | Tablet height | Desktop height | Pinned header (px) | % of 844 px screen | Interactive elements | Targets under 24 px | Text elements under 13 px |
|---|---|---|---|---|---|---|---|---|---|
| / | 14843 | 17.6 | 11300 | 8865 | 105 | 12% | 30 | 6 | 67 |
| /office/ | 7356 | 8.7 | 5803 | 4393 | 153 | 18% | 32 | 4 | 44 |
| /templates/ | 5090 | 6.0 | 4821 | 3353 | 105 | 12% | 17 | 4 | 8 |
| /security/ | 8357 | 9.9 | 6240 | 5420 | 105 | 12% | 9 | 4 | 65 |
| /founders/ | 2432 | 2.9 | 1742 | 1353 | 105 | 12% | 9 | 4 | 2 |
| /whats-new/ | 2266 | 2.7 | 1872 | 1720 | 105 | 12% | 9 | 4 | 9 |
| /waitlist/ | 1477 | 1.8 | 1202 | 1001 | 105 | 12% | 14 | 6 | 1 |
| /demo/professional/ | 7909 | 9.4 | 6773 | 6016 | 185 | 22% | 43 | 8 | 1 |
| /waitlist/privacy/ | 1440 | 1.7 | 1024 | 803 | 105 | 12% | 10 | 5 | 1 |
| /demo/essential/ | 8161 | 9.7 | 6449 | 5905 | 133 | 16% | 37 | 8 | 1 |
| /demo/card/ | 5262 | 6.2 | 3992 | 3814 | 133 | 16% | 30 | 8 | 2 |
| /demo/professional/guides/ | 2994 | 3.5 | 2616 | 2488 | 185 | 22% | 24 | 8 | 1 |
| /demo/professional/calculator/ | 3807 | 4.5 | 3141 | 2752 | 185 | 22% | 29 | 8 | 1 |
| /demo/professional/appointment/ | 4134 | 4.9 | 3659 | 3170 | 185 | 22% | 31 | 8 | 1 |
| /demo/professional/life/ | 4793 | 5.7 | 4079 | 3745 | 185 | 22% | 36 | 11 | 1 |
| /demo/professional/aca/ | 4847 | 5.7 | 4087 | 3729 | 185 | 22% | 36 | 11 | 1 |
| /legal/privacy/ | 1042 | 1.2 | 1024 | 800 | 0 | 0 | 6 | 3 | 0 |
| /demo/professional/life/term-vs-permanent/ | 5166 | 6.1 | 4097 | 3594 | 185 | 22% | 23 | 8 | 1 |
| /demo/professional/aca/subsidies-and-dates/ | 4888 | 5.8 | 3810 | 3425 | 185 | 22% | 23 | 8 | 1 |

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
