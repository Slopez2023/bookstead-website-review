# 03. Logic and flow

Does every path a visitor can take work, make sense, and end somewhere useful? Tested by scripted clicks in Chromium on 1280 px and 390 px viewports, plus direct HTTP requests for redirects and status codes. Raw data: [`data/pages.json`](data/pages.json), [`data/calculators-and-forms.json`](data/calculators-and-forms.json), [`data/es-anchors-typography.json`](data/es-anchors-typography.json).

## Verdict

The mechanics are sound: no broken internal link, no failed request, no console error, every in-page anchor resolves, forms validate correctly, calculators compute correctly in normal use. The problems are at the **ends** of flows: three places where a visitor reaches something that cannot finish (the price comparison, the demo form, the Money tab), one navigation flaw (Back), and a few calculator edge cases.

## Journeys tested

| # | Journey | Steps | Result |
|---|---|---|---|
| J1 | Land and join the waitlist | Home, click "I want to be among the first", fill email, tick consent, submit | Form and validation pass. **A real submission was not made** (to avoid adding an entry to the owner's list), so the success state, the confirmation email and the double opt-in are untested |
| J2 | Understand the plans | Home, "See the plans" (`#plans`), read table, open Templates, open demos | Works. Anchor lands with the heading 112 px below the sticky header (clear). Connect is on Home but not on Templates (F-03) |
| J3 | Work out the cost | Home, comparison tool, commission calculator | Arithmetic correct. **Dead end:** comparison always ends "Prices aren't published yet." (F-01). Commission tool requires a plan price the site does not give |
| J4 | Try the office | `/office/`, tour tabs 01-04, Inbox, open a contact, Pipeline, Documents, Indicators, Money, personas | All work except Money (locked by design: "They stay hidden in this demo.") |
| J5 | See an agent page | `/demo/card/`, `/demo/essential/`, `/demo/professional/`, book a slot, open the Personalize panel | Works. Booking: choosing a day and time shows "Demo: this calendar is not connected. No appointment is made." The form's submit is disabled (F-04) |
| J6 | Read a guide and use the life calculator | `/demo/professional/life/`, term-vs-permanent, `/calculator/` | Works; decimal-point bug in the calculator (F-11) |
| J7 | Switch to Spanish | EN/ES toggle on Home, navigate, Back | Works; see [14](14-bilingual-spanish.md) for what is not remembered |
| J8 | Hit a bad URL | `/nope/` | Branded bilingual 404 ("Page not found / Go to Bookstead / Ir a Bookstead") with real HTTP 404 and `noindex` |
| J9 | Use browser navigation | Scroll Home to 3,000 px, open Security, press Back | Returns at scroll position 0 (F-10). Page title updated correctly on each step |
| J10 | Phone menu | Open hamburger, use links, press Esc | Opens with 7 items including the main call to action. Esc does not close it (F-20) |

## Dead ends and half-finished flows

1. **Price comparison (home).** After typing amounts and choosing a plan, the result is "What you pay today for what you filled in: $85/mo" followed by "Prices aren't published yet." No comparison is ever shown. (F-01)
2. **Commission calculator (home).** Needs "What you pay per month for your office ($)", hint "The monthly price of your plan." The visitor must guess the figure. (F-01)
3. **Demo forms.** One `<button type="button" disabled>` labelled "Demo form". Nothing can be sent. The page's own text says "Demo: this form is not connected. Nothing you type here is sent or saved", which is clear, but the button label is not. (F-04)
4. **Money tab in the office demo** is locked, although commissions are a headline benefit. (F-04)
5. **Professional plan.** Has the fullest demo and a button on Home, but "it has no date or price, and it can't be bought or reserved". The only action available is the waitlist. (F-03)
6. **Waitlist.** Collects only an email, then promises a review of "each application" with a license check. There is no application. (F-02)

## Navigation and state

| Behavior | Observed | Verdict |
|---|---|---|
| Internal links | 19 pages, 0 broken; every `href` found resolves | Pass |
| In-page anchors | 42 hash links followed; all 42 target ids exist | Pass |
| Redirects | `www` to apex: 301. `/security` to `/security/`: **307** (temporary). `http://` to `https://`: **none, page is served over HTTP** | Mixed (F-13) |
| 404 | Real 404, branded, bilingual | Pass |
| Page title on in-app navigation | Updates every time | Pass |
| Scroll position on navigation | Resets to top (correct for a new page) | Pass |
| Scroll position on Back | Lost | Fail (F-10) |
| Focus on navigation | Moves to the app container, not the heading | Minor (F-20) |
| Browser history | Back and forward work; language param kept | Pass |
| External links | 24 `target=_blank` links, all `rel="noopener noreferrer"` | Pass |
| Phone and email links | `tel:` and `mailto:` present on demo pages | Pass |

## Forms

| Form | Fields | Validation behavior | Verdict |
|---|---|---|---|
| Waitlist | email, consent checkbox (+ hidden spam trap) | Blank: two alerts, focus to email. `not-an-email`: alert. `a@b`: rejected. 300-character address: rejected. Valid email without consent: only the consent alert, focus moves to the checkbox. No network request is made on invalid input | Excellent |
| Demo contact form (x10 demo pages) | name, phone, email, topic, message, 3 consent checkboxes (call, text, WhatsApp) | Submit disabled; text and WhatsApp checkboxes carry carrier-rate and STOP language | Not testable (F-04) |
| Comparison tool | 5 amounts + plan radio | Amounts over 100,000 rejected with a clear message; the appointments field disables itself for Starter and its value is excluded and explained | Good |
| Commission tool | 5 fields | See [04](04-calculators-test-log.md) | Good arithmetic, weak edge handling |
| Life-need tool | 8 amounts | See [04](04-calculators-test-log.md) | Decimal bug |
| Personalize panel | 3 option groups (palette, font, cover) | Options persist in the URL (`?palette=3&font=2&hero=1&sections=lines,dates,booking,about,areas,faq`); "Back to default" and "Close" work | Good |

## The office demo in detail

Tour tabs: **01 Your page** (templates, "6 palettes, 3 font combinations and 3 covers, all contrast-tested", an "Open the Essential demo" link), **02 Your office** (live inbox with 6 fictional contacts, language tag, per-channel consent chips, line tag; Pipeline, Documents, Indicators, Money tabs; open a contact for line, language, stage, per-channel consent and a timeline), **03 Compliance tools** (license status `active (demo)`, `third_party_requests · 0`, a consent log table by time/client/channels), **04 Your data** (an `export/` listing with `clients.csv`, `notes.csv`, `consent-log.csv`, `do-not-contact.csv`, 5 documents; "90 days of read-only access after you leave"; "Your page address redirects for 90 days").

Persona cards (five): Independent agent (WhatsApp and Excel), Captive agent, Licensed agent returning, Risk-conscious agent, and the default Agency/IMO view. The content is specific and honest: for captive agents it says "Check your contract before using it: many captive agent contracts require approval of any page or advertising of your own, and some don't allow it". Of everything on the site, these cards come closest to the audience's own words.

Two small design observations: (a) struck-through channel chips mean "no consent for this channel", and I found no legend on the inbox view itself explaining that; (b) the hero demo on Home and the `/office/` demo show different counts (Inbox 3 vs 6), which are separate fictional datasets, not an error.

## Logic checks on content

- The Starter plan says Life only and "Health (ACA): from Essential"; the same statement appears on Home and Templates. Consistent.
- The Essential column lists "Annual content update: We update your content once a year"; Starter says "Not included". Consistent with Templates.
- Demo booking days: today is Wednesday, December 2, 2026, and the calendar offers Thu Dec 3, Fri Dec 4, Mon Dec 7, Tue Dec 8, Wed Dec 9: weekdays correct, weekend skipped, as the stated hours say ("Monday to Friday, 9:00 am to 6:00 pm. Saturdays by appointment").
- The Professional demo hero says "Next opening: Tuesday 10:00 am" while the calendar on the same site lists five days starting Thursday, Dec 3. I did not check which slots are marked unavailable, so this may be intentional demo data; if every slot is open, the hero text contradicts the calendar.

## Backlog items from this topic

F-01, F-04, F-10, F-11, F-12, F-13, F-20. See [01-priority-backlog.md](01-priority-backlog.md).
