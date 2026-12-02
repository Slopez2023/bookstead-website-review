# 08. UI and visual design

How the interface is built and how it looks, with the measured values behind each judgment. All numbers are computed styles read from the live pages (Chromium, 1280 px unless stated). Raw data: [`data/es-anchors-typography.json`](data/es-anchors-typography.json), [`data/colors.json`](data/colors.json), [`data/non-text-contrast.json`](data/non-text-contrast.json). Screenshots: [`evidence/screens/`](evidence/screens/) (full pages) and [`evidence/slices/`](evidence/slices/) (viewport crops).

## Verdict

A confident, consistent interface: a dark navy and warm paper palette, one display face for headings, one text face, one monospace face for "technical" accents, 4 to 6 px corners, thin borders, and almost no decoration. There is **no layout breakage at any of the three widths**, no clipped text, no overlapping elements, no shifting content (layout shift 0). The weaknesses are density on phones (pinned header, 12 px text), the faint form-field borders, an uneven tile grid, and a developer-flavored visual language in places.

## Typography

Marketing site (Home, Security, Templates, Office, Founders, Waitlist):

| Role | Face | Desktop | Phone | Weight / line height |
|---|---|---|---|---|
| H1 | Archivo Variable | 57.6 px (60 px on Security) | 38.4 px | 700, line height 1.0 |
| H2 | Archivo Variable | 36 px | 30 px | 700, 40 / 36 px |
| H3 | Archivo Variable | 20 px | 20 px | 700, 28 px |
| Lead / intro | Public Sans Variable | 20 px | 18 px | 400, 28 / 29 px |
| Body | Public Sans Variable | 16 px | 16 px | 400 |
| Labels, table text | Public Sans Variable | 14 px | 14 px | 400 / 600 |
| Code, tags, "typewriter" accents | JetBrains Mono Variable | 12 to 12.5 px | 11.2 to 12.5 px | |

Where the words go (home page, 1,988 words including navigation and footer):

| Measure | Value |
|---|---|
| Public Sans (body) | 1,664 words (84%) |
| JetBrains Mono (code/tags) | 175 words (9%) |
| Archivo (headings) | 149 words (7%) |
| Words at 16 px | 949 (48%) |
| Words at 14 px | 513 (26%) |
| Words at 18 to 20 px | 283 (14%) |
| Words under 13 px | 159 (8%): 12 px (116), 12.5 px (41), 11.2 px (2) |
| Weights | 400: 1,515 words; 600: 233; 700: 234; 500: 6 |

The type scale is tidy (a small number of sizes: 12, 14, 16, 18, 20, 24, 30, 36, 48, 57.6) and body copy is comfortably large. The extra-small sizes are used for the status banner, stat labels, tags and code, where legibility matters most in the banner ("we are not taking orders yet" at 12 px).

Demo agent pages deliberately use different pairings per template (Source Serif 4 + Libre Franklin on Professional by default, Fraunces + Source Sans 3 on Essential, Manrope + Public Sans on Card). Verified that each of the three font options on each template really applies both the heading and the body face (checked computed `font-family` of the H1 and a paragraph in all 9 combinations).

## Color (marketing site)

Measured from computed backgrounds weighted by on-screen area, text colors by usage, and borders:

| Role | Value | Where |
|---|---|---|
| Sand (section background) | `#F1EFE9` | alternating sections |
| Paper (page background) | `#FBFAF7` | main background |
| White | `#FFFFFF` | cards, inputs |
| Navy (header, hero, dark sections) | `#0B1A33` (also at 75% over the video) | header, hero, Security dark band |
| Navy lighter | `#12264A`, `#1B3460`, `#2A4373` | panels, borders on dark |
| Ink (text on light) | `#0E1F3B` | headings and body |
| Slate (secondary text) | `#3A4A63` | |
| Text on navy | `#C9D5E8`, `#A9B8CF`, `#7F93B3` | |
| Brand green, action | `#2C6E5A` | primary buttons (white text 6.03:1) |
| Green, text | `#1E7A52`, `#1F5546` | links, accents (4.61:1 on sand: the lowest text contrast on the site) |
| Mint accent | `#72E3AE` | highlights on navy ("connected.") |
| Amber banner | `#F5C26B` (text `#F5D58A` on dark) | launch banner |
| Blue accent on dark | `#9CC4FF` | code highlights |
| Border | `#E3E0D8` | cards and rules |
| Input border | `#A3A3A3` | calculators (2.2 to 2.4:1, see F-23) |

Corner radius: 4 px and 6 px on the marketing site; the Professional demo also uses pill (9999 px) buttons and the Card demo uses 16 px cards. The palette is restrained: navy plus warm paper, one green for action, one amber for status.

## Contrast: text

Own measurement of every visible text color against its computed background on 10 page/width combinations (index of unique foreground/background/size pairs: 29 to 53 per page): **0 failing pairs**, lowest 4.61:1 (the green on sand, used for large text and a few 12 px labels on `/office/`). Text over the animated hero video: worst case 6.9:1. See [09](09-accessibility.md).

## Contrast: form fields (the weak spot)

Field borders are 1.29 to 2.42:1 against their backgrounds; the waitlist email field is 1.32:1. See F-23 in [01](01-priority-backlog.md) and the table in [09](09-accessibility.md). Visually the fields still look clean in screenshots, which is why this is easy to miss.

## Layout and spacing

- **Container and grid:** content is centered in a wide container with consistent gutters. At 1280 px the plan table spans the full container; at 768 px most grids drop to one or two columns; at 390 px everything stacks.
- **Page length:** Home 8,865 px (desktop), 11,300 px (tablet), 14,843 px (phone). The longest pages after Home are the Professional demo (7,909 px on a phone) and the Essential demo (8,161 px). The shortest is the waitlist (1,477 px on a phone), which keeps the conversion form close to the top.
- **Section rhythm:** alternating paper and sand bands with a dark hero and a dark closing band on Security. This works well and breaks up the long Home page.
- **The "how a contact travels" section** pairs a four-step list on the left with a short dark code card on the right. At 1280 px the card is far shorter than the list, leaving a large empty area under it.
- **The "what every plan includes" grid** alternates between tiles with a screenshot (01, 03, 08) and tiles with a large number (02, 04...), so some tiles look finished and some look like placeholders. I read the number tiles as a stand-in for missing screenshots; if that is intentional, it is not obvious.
- **Browser bar color:** the `theme-color` meta tag (which tints the address bar on Android and some iOS browsers) is navy `#0B1A33` on Home, Security, Waitlist and Waitlist privacy, but paper `#FBFAF7` on 15 pages, including Office, Templates, Founders and What's new whose headers are navy, and the Professional demo whose whole page is dark (`#0F172A`). On those pages the browser bar and the page header clash on phones (F-24).
- **No horizontal overflow** at any width; tables sit inside scroll containers where needed.

## Components

| Component | Observation |
|---|---|
| Primary button | Green `#2C6E5A`, white 16 px semibold text, about 48 px tall on desktop, arrow glyph. Clear and consistent across all pages. The same label ("I want to be among the first") is used 5 times on Home |
| Secondary button | Outlined or text with arrow ("See the plans", "See live demo") |
| Header | Logo, five links, EN/ES segmented control, primary button. Active page is underlined in green. Sticky |
| Banner | Amber status bar. On demo pages two further bars (dark and yellow `#FFE58A`) stack above the navigation |
| Cards | White, 1 px `#E3E0D8` border, 6 px radius, little shadow |
| Comparison table | Dark navy header row, "Recommended" mint badge on Essential, check icons plus the word "Included" (never color alone), monospace small-caps row labels |
| Calculator panel | Two columns on desktop (inputs left, result right), labelled fields with helper text, inline error messages, result in a card |
| Dialog (Personalize) | Radio groups, a share link, "Choose this look", "Back to default", "Close" |
| Typewriter accent | Monospace green accent in some H1s ("click anything", "two jobs") with a blinking caret; stops under reduced motion |
| Code cards | Dark navy cards with syntax-colored text (see F-05) |

## Responsiveness

At 768 px the layouts are clean two-column or single-column variants of the desktop. At 390 px the first screen is one composition (headline, sub-line, primary button, then the demo panel). There is no point at which any content collides or is cut off. Issues are about space, not breakage: pinned header height (F-07), 12 px banner (F-21), page length (F-08).

## Motion

Autoplaying muted hero video with a visible pause button; a typewriter animation in a few headings; a looping animated demo panel in the hero ("Pause animation" control). Removed entirely under `prefers-reduced-motion` (zero animations running, no video). Good.

## Visual language: what to keep, what to reconsider

Keep: the palette, the Archivo/Public Sans pairing, the thin-border card style, the dark/light banding, the Personalize panel's six curated looks per template.
Reconsider: monospace and code-card styling in a section aimed at non-programmers (F-05); one-off number tiles in the feature grid; the empty space beside the "how a contact travels" card at wide widths.

## Backlog items from this topic

F-05, F-07, F-21, F-23, F-24. See [01-priority-backlog.md](01-priority-backlog.md).
