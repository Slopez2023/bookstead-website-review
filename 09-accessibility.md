# 09. Accessibility

Standard used: WCAG 2.2 level AA, plus axe-core "best-practice" rules. Tools: axe-core 4.10.2 run in Chromium on all 19 pages in English **and** Spanish (38 page states), plus manual tests: keyboard traversal, form error behavior, target sizes, contrast by pixel sampling, reduced-motion emulation, and a 324-run contrast sweep of the Personalize options ([13-branding-and-theme.md](13-branding-and-theme.md)). Automated tools find roughly a third of real accessibility problems; the lack of screen-reader testing is listed in [15-methodology-and-limits.md](15-methodology-and-limits.md).

## Result in one line

**No serious or critical issues were found by axe on any of the 38 page states.** Three moderate best-practice items remain, and manual testing found several smaller ones, the most significant being faint form-field borders (below). This is better than most sites at this stage.

## axe results, aggregated

| Rule | Impact | Pages affected (EN) | Pages affected (ES) | Total elements | Example element |
|---|---|---|---|---|---|
| landmark-complementary-is-top-level | moderate | 7 | 7 | 14 | `<aside class="mt-6 flex items-start gap-3 rounded-xl border border-s-line bg-s-paper p-4 t` |
| landmark-unique | moderate | 1 | 1 | 2 | `<section aria-labelledby="compare-title" class="border-y border-s-line bg-s-mist py-12 md:` |
| region | moderate | 11 | 11 | 42 | `<span class="hidden font-semibold sm:inline">WhatsApp</span>` |

What each means:
- `landmark-complementary-is-top-level`: an `<aside>` is nested inside another landmark. On the office tour and the demo pages the "situation" side note sits inside `<main>`. Fix: move it out of `<main>` or change its element/role.
- `region`: some content is not inside any landmark (for example the floating WhatsApp button on demo pages, which is outside `<main>`). Fix: put it in a labelled landmark or `<aside>`.
- `landmark-unique`: two sections on `/templates/` share the same landmark label. Fix: give each a distinct `aria-label`/heading association.

## Per-page axe findings

| Page | English rules triggered | Spanish rules triggered |
|---|---|---|
| / | none | none |
| /office/ | landmark-complementary-is-top-level | landmark-complementary-is-top-level |
| /templates/ | landmark-unique | landmark-unique |
| /security/ | none | none |
| /founders/ | none | none |
| /whats-new/ | none | none |
| /waitlist/ | none | none |
| /demo/professional/ | landmark-complementary-is-top-level, region | landmark-complementary-is-top-level, region |
| /waitlist/privacy/ | none | none |
| /demo/essential/ | region | region |
| /demo/card/ | region | region |
| /demo/professional/guides/ | region | region |
| /demo/professional/calculator/ | landmark-complementary-is-top-level, region | landmark-complementary-is-top-level, region |
| /demo/professional/appointment/ | region | region |
| /demo/professional/life/ | landmark-complementary-is-top-level, region | landmark-complementary-is-top-level, region |
| /demo/professional/aca/ | landmark-complementary-is-top-level, region | landmark-complementary-is-top-level, region |
| /legal/privacy/ | region | region |
| /demo/professional/life/term-vs-permanent/ | landmark-complementary-is-top-level, region | landmark-complementary-is-top-level, region |
| /demo/professional/aca/subsidies-and-dates/ | landmark-complementary-is-top-level, region | landmark-complementary-is-top-level, region |

## Keyboard and landmarks

| Page | Tab stops before main content | Skip link | `<nav>` | `<main>` | `<aside>` | `<footer>` |
|---|---|---|---|---|---|---|
| / | 10 | yes | 1 | 1 | 0 | 1 |
| /office/ | 10 | yes | 2 | 1 | 1 | 1 |
| /templates/ | 10 | yes | 1 | 1 | 0 | 1 |
| /security/ | 10 | yes | 1 | 1 | 0 | 1 |
| /founders/ | 10 | yes | 1 | 1 | 0 | 1 |
| /whats-new/ | 10 | yes | 1 | 1 | 0 | 1 |
| /waitlist/ | 10 | yes | 1 | 1 | 0 | 1 |
| /demo/professional/ | 11 | yes | 1 | 1 | 1 | 1 |
| /waitlist/privacy/ | 10 | yes | 1 | 1 | 0 | 1 |
| /demo/essential/ | 10 | yes | 1 | 1 | 0 | 1 |
| /demo/card/ | 9 | yes | 1 | 1 | 0 | 1 |
| /demo/professional/guides/ | 11 | yes | 1 | 1 | 0 | 1 |
| /demo/professional/calculator/ | 11 | yes | 1 | 1 | 1 | 1 |
| /demo/professional/appointment/ | 11 | yes | 1 | 1 | 0 | 1 |
| /demo/professional/life/ | 11 | yes | 1 | 1 | 1 | 1 |
| /demo/professional/aca/ | 11 | yes | 1 | 1 | 1 | 1 |
| /legal/privacy/ | 0 | no | 0 | 1 | 0 | 1 |
| /demo/professional/life/term-vs-permanent/ | 11 | yes | 1 | 1 | 1 | 1 |
| /demo/professional/aca/subsidies-and-dates/ | 11 | yes | 1 | 1 | 1 | 1 |

- A "Skip to content" link exists on every page except `/legal/privacy/`, and its `#main` target exists. After 9 to 11 Tab presses the focus reaches the main content when the skip link is not used.
- Focus indicators are visible on all interactive controls tested (2 px solid outline on buttons, browser default ring on links). No control with a missing focus indicator was found.
- **Menu:** pressing Esc does not close the open phone menu (`aria-expanded` stays `true`).
- **Route changes:** the page title and H1 update on each in-app navigation and scroll resets to the top, but focus lands on the app's top-level container instead of the new page heading, so a screen-reader user may not hear that the page changed.
- `/legal/privacy/` (the demo agent's example privacy notice) has a `<main>` but no header, no navigation and no skip link; the first Tab stop is its Back button. Low impact because the page is short.

## Forms

- All 103 visible form fields across the 19 pages have an accessible label (none unlabeled).
- The waitlist form is a model implementation: errors use `role="alert"`, fields get `aria-invalid="true"` and `aria-describedby` pointing at the message, focus jumps to the first invalid field, the email field has `autocomplete="email"` and `maxlength=254`, and the spam honeypot is off-screen (`left:-10000px`), `tabindex="-1"`, `aria-hidden`. Values tested: blank, `not-an-email`, `a@b`, a 300-character address, valid email without consent. All were handled correctly, and none sent a request.
- Demo forms: the only submit control is a **disabled** button labelled "Demo form" (`type="button"`, `disabled`). A disabled button gives no feedback and reads as broken to assistive technology; it also means the form cannot be tried. See F-04.
- Calculator fields: labelled, `inputmode="decimal"`, `aria-describedby` for hints, `aria-invalid` toggles on bad input.

## Target size (WCAG 2.2, 2.5.8)

On a 390 px phone, interactive elements under 24 x 24 px: 4 to 11 per page, most commonly the **plan radio buttons (16 x 16)** and footer text links (16 to 20 px tall: "info@mybookstead.com" 157 x 16, "How we use your email" 150 x 20, "Who is responsible for what" 182 x 16). Inline links inside sentences are exempt; standalone footer links and bare radio inputs are not unless their clickable area (the label) is larger. Fix: add vertical padding to footer links and make the radio label the full target.

## Color contrast

- axe `color-contrast` reported **no violations** on any of the 38 page states.
- Independent measurement of every visible text color against its computed background on 10 page/width combinations: **0 failing pairs**. The lowest ratio on the marketing site is **4.61:1** (green `rgb(30,122,82)` on beige `rgb(241,239,233)`), used for 48 px text (needs 3:1, so large margin) and, on `/office/`, for 12 px labels (needs 4.5:1: passes by 0.11).
- Text over the animated hero video: sampled the background pixels behind the hero paragraph with the text hidden. Worst case **6.9:1** on desktop and **6.9:1** on phone against `rgb(201,213,232)` text (4.5:1 needed). Passes.
- 324 runs (3 templates x 54 look combinations x 2 widths) of the axe contrast rule: **0 violations** (details in file 13). 1 to 5 elements per run are reported "incomplete" because they sit on images; these need a human look.

## Motion

- `prefers-reduced-motion: reduce`: the hero video is not rendered and no CSS/Web animations run (0 running animations). Compliant.
- Without that preference: the home page has an autoplaying muted looping video with a visible **"Pause background video"** button and a second **"Pause animation"** control, both keyboard reachable (tab stops 11 and 14). This satisfies WCAG 2.2.2 (Pause, Stop, Hide). The animated typewriter headline accents (`connected|`, `click anything|`) include a blinking caret.

## Language and structure

- `<html lang>` is `en` on all pages and switches to `es` with `?lang=es`. Page titles are translated.
- Heading structure: one `<h1>` per page, no skipped levels on any page (heading outlines in [`data/pages.json`](data/pages.json)).
- Images: 7 `<img>` elements, all with width and height attributes (no layout shift); 1 has empty `alt=""` (a decorative Professional template preview on `/templates/`, which is correct for decorative images).
- Text size: smallest text is 11.2 px (hero panel stat labels). Body text is 16 to 20 px.


## Non-text contrast: form-field boundaries (WCAG 1.4.11, AA)

axe does not test this, so I measured it: the border color of each text field against the color directly behind it. A field's edge is what tells a low-vision user where to type, and WCAG asks for at least 3:1 when the border is the visual cue (the field fill itself is almost the same color as its background, 1.0 to 1.15:1).

| Page | Field | Border color | Behind it | Border vs background | Needs |
|---|---|---|---|---|---|
| home | `#calc-premium` | rgb(163, 163, 163) | rgb(251,250,247) | **2.42:1** | 3:1 |
| home | `#pay-page` | rgb(163, 163, 163) | rgb(241,239,233) | **2.19:1** | 3:1 |
| waitlist | `#wl-email` | rgb(227, 224, 216) | rgb(255,255,255) | **1.32:1** | 3:1 |
| demo-essential | `input[name=name]` | rgb(223, 227, 234) | rgb(255,255,255) | **1.29:1** | 3:1 |
| demo-essential | `input[name=phone]` | rgb(223, 227, 234) | rgb(255,255,255) | **1.29:1** | 3:1 |
| demo-essential | `select[name=line]` | rgb(223, 227, 234) | rgb(255,255,255) | **1.29:1** | 3:1 |
| demo-essential | `textarea[name=message]` | rgb(223, 227, 234) | rgb(255,255,255) | **1.29:1** | 3:1 |
| demo-calculator | `input[name=name]` | rgb(46, 60, 88) | rgb(26,36,56) | **1.41:1** | 3:1 |
| demo-calculator | `input[name=phone]` | rgb(46, 60, 88) | rgb(26,36,56) | **1.41:1** | 3:1 |
| demo-calculator | `select[name=line]` | rgb(46, 60, 88) | rgb(26,36,56) | **1.41:1** | 3:1 |
| demo-calculator | `textarea[name=message]` | rgb(46, 60, 88) | rgb(26,36,56) | **1.41:1** | 3:1 |

Every text field tested fails by a clear margin. The most important is the **waitlist email field, 1.32:1**: a pale border on a white card, on the site's only conversion form. In screenshots it is visible to people with typical vision, but it is the weakest edge on the site. The home calculators are better (2.19 to 2.42:1) but still below 3:1. The custom-styled checkboxes and radios have no CSS border (they draw their own box) and were not measured; they should be checked by eye.

Fix: darken field borders to at least 3:1 against their surroundings (for example `#767676` or darker on white gives 4.5:1; the neutral-400 `#A3A3A3` used on Home gives 2.5:1 on white). Suggested rule: one `--field-border` token, checked in each of the 54 template looks.

Backlog: F-23.

## Backlog items from this topic

F-20 (menu Esc, focus on route change, landmarks), F-21 (text under 13 px and target sizes), F-23 (form-field border contrast). See [01-priority-backlog.md](01-priority-backlog.md).
