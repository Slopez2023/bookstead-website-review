# 06. UX and conversion

This file reads the site as its target visitor: an independent, licensed insurance agent in Florida (Life and/or ACA), probably bilingual, probably working from a phone, WhatsApp and a spreadsheet, who is deciding whether to give an email address now and money later. The only conversion goal on the site is **joining the waitlist**; the only measurable "second goal" is trying a demo.

Method: full-page and viewport screenshots at 390, 768 and 1280 px (see [`evidence/`](evidence/)), a read of every word on the main pages ([`data/text-*.txt`](data/)), and the click-through tests in [03](03-logic-and-flow.md).

## What works

- **A clear one-line promise and an honest status.** "Your web page and your insurance office, connected." The banner on every page says "Launch planned for January 2027 · we are not taking orders yet." Nobody is misled into thinking they can buy.
- **A single, well-placed primary action** with a consistent label, and a header button that follows the visitor.
- **A visible language switch** on every page, in the header.
- **Specific, honest boundaries.** The "What Bookstead doesn't do" section says plainly: it does not sell leads, is not a dialer, does not send mass texts, is not a quoting tool, does not include E&O, takes no percentage. Several items carry a "COMING SOON" marker rather than implying they exist.
- **Calculators that can show a loss.** The commission tool reports negative differences ("-$2,499 a month") when the agent's own contracts pay less than their agency's. That makes the positive results more believable.
- **A demo that feels like a real product**, with fictional but plausible data, per-channel consent, a pipeline, an export view, and personas written in the audience's own terms ("WhatsApp & Excel", "chargebacks & call nerves").

## Home page, section by section

The home page has a hero plus nine headed sections (1,480 words of main content). The same call-to-action label is used 5 times, including the header button.

| # | Section | Purpose | Observation |
|---|---|---|---|
| 1 | Hero with live demo panel | Promise + proof | Strong. No mention of Florida or price (F-01, F-02) |
| 2 | What every plan includes: your office | 8 feature cards | Clear. Tiles alternate between a screenshot and a plain number, which reads as uneven rather than deliberate |
| 3 | Your page and your office, connected | 3 benefit lines | Short and good |
| 4 | How a contact travels | Mechanism | Four steps with code snippets and a JSON file (F-05) |
| 5 | What you pay for separately today | Cost comparison tool | **Appears before the plans are explained** and always ends without a result (F-01, F-08) |
| 6 | Choose how much your page works for you | Plans table, Connect, Professional | The core of the pitch. No prices |
| 7 | Extras | Own domain | One item, no price |
| 8 | What Bookstead doesn't do | Boundaries | Honest and useful; long (6 cards) |
| 9 | Do the math with your own numbers | Commission calculator | Needs a plan price the site does not state (F-01) |
| 10 | Launch planned for January 2027 | Final call to action | Good close |

Suggested order: hero, what you get, how it works (plain language), **plans and price**, then the two calculators, then boundaries, then the call to action. Putting the plans table before the calculators means the tools refer to things the visitor has already seen.

## First-five-seconds test

What a visitor can answer from the first screen without scrolling (desktop and phone):

| Question | Answered? |
|---|---|
| What is it? | Yes: web page plus insurance office |
| Who is it for? | Partly: "insurance office" implies agents; "independent insurance agents" appears only in the meta description |
| Where does it work? | **No** (Florida is never on the first screen) |
| What does it cost? | **No** |
| Can I use it now? | Yes: the banner says no |
| What do I do next? | Yes: one prominent button |
| Is it in Spanish? | Yes: "In English and Spanish." and the EN/ES toggle |

## Cost: the largest conversion gap (F-01)

The site's argument is that an agent who leaves an agency stops paying it a share of commission and pays a flat fee instead. The commission calculator turns that into a monthly dollar comparison. The only number the tool needs from the site is the fee. The site does not give it. Consequences:

1. A visitor cannot judge whether the product is worth considering, so the rational move is to leave or to join the list "just in case", which attracts the wrong sign-ups.
2. The calculator's result is only as meaningful as the price the visitor guesses. A visitor who types $10 will see a more flattering result than one who types $99.
3. The Founders page offers "a founding monthly price for 12 months, then the list price, depending on the template" but names neither.

## Florida scope (F-02)

Every product detail is Florida-specific (the DFS license check, the Florida Marketplace, Central Florida demo agent), yet the word Florida is below the first screen on Home, and the waitlist says the product "may open first in some states". An agent in Georgia or Texas has no way to tell from the hero. The waitlist form collects no state, so the owner cannot tell either.

## The waitlist and founding places

- The form is short and well built ([03](03-logic-and-flow.md)). Its consent line is explicit and the privacy notice is clear and specific about retention (7 days for unconfirmed emails, 2 days for the IP fingerprint).
- It promises "We review each application and check your license" but only an email is collected; a second contact is needed to get a name, license number and lines sold.
- The founding offer is a good idea (10 places, 12-month founding price, direct feedback channel) and the rules are explicit, including what a founder gives up if they cancel. It is let down by the missing price and the two ambiguities listed in [05](05-truth-and-claims.md).

## Offers and naming (F-03)

Home: Starter, Essential, Connect, Professional (plus Extras: own domain). Templates: Starter, Essential, Professional. Demos: Starter ("Card"), Essential, Professional. The word "Card" is the demo's URL and raw page title (`Daniel Rivera, insurance agent (Card demo)`); the plan name on the site is "Starter". Pick one name.

The Professional plan, which "has no date or price and can't be bought or reserved", gets: a dashed "coming later" card on Home, a button "See the demo of the Professional plan", a card on Templates, and a seven-page demo. Of the four offers it has the most surface area and the least certainty.

## Trust and identity (F-22)

What the site does to earn trust: honest status, a readable Security page, "We don't claim SOC 2 or HIPAA certification", a security.txt file, no trackers, plain consent language, a DFS license link.

What is missing: any statement of who is behind Bookstead. No company name, no people, no location, no About page. The footer says "Bookstead is a software company" while the privacy notice says the company that will run Bookstead "is formed" later. For visitors who work in a regulated trade and are routinely warned about vendors and lead sellers, this is the question the page never answers.

## Comprehension and tone (F-05)

- Most of the copy is short, concrete and written to the agent ("You enter the data", "you send them yourself", "You contact the person yourself"). The honest limits are an asset.
- The "How a contact travels" panel, the `contact.json` block, and the Security page's monospace tags are written for engineers. About 175 words on the home page are set in the monospace face. A WhatsApp-and-Excel agent will skim past them at best.
- Jargon is mostly the audience's own (ACA, E&O, FMO, IMO, OE, CRM). "FMO" is used once with no explanation; "OE" appears once inside the JSON example.
- The persona cards on `/office/` are the best copy on the site and are two clicks from the home page. Consider showing the persona choice on Home ("I'm an independent agent / captive / returning") so the right message appears early.

## Demo quality (F-04)

What works is listed in [03](03-logic-and-flow.md). What a visitor cannot do: see commissions, submit the demo form and watch it arrive in the demo inbox. These two are the clearest proof of the two things the site sells (more commission kept, and no lost contacts).

The Personalize panel is a strong feature: 6 palettes, 3 font pairs and 3 covers per template, a shareable link, and a "Back to default" button. It shows agents that the page can look like theirs.

## Spanish-speaking visitors (F-06)

A visitor whose phone is set to Spanish gets English on arrival; the toggle is visible but nothing prompts them. Spanish parity is otherwise complete ([14](14-bilingual-spanish.md)).

## Measuring conversion (what to track once launched)

The site deliberately has no analytics. If the owner wants evidence on which of these findings matter, privacy-respecting options exist (server-side counts of waitlist submissions, a count of demo link clicks via a first-party endpoint). Suggested simple measures, none of which needs a cookie:

1. Waitlist submissions per day, by language view.
2. Share of visitors who reach `/waitlist/` and share who submit.
3. Clicks to each demo.
4. Referring channel (WhatsApp links versus direct), from the `Referer` header where present.

Suggested experiments after the price decision: (a) hero sub-line with and without "for Florida-licensed agents"; (b) price shown versus "price at launch"; (c) plans table before versus after the calculators; (d) poster image versus video on phones.

## Backlog items from this topic

F-01, F-02, F-03, F-05, F-22. See [01-priority-backlog.md](01-priority-backlog.md).
