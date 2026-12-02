# 04. Calculators: full test log

Three calculators were tested with 42 input cases. Method: fill the fields through the browser (Playwright), wait 250 ms, then diff the section text against its empty state so only text that appeared in response to the input is recorded. Raw results: [`data/calculators-and-forms.json`](data/calculators-and-forms.json).

**Summary:** the arithmetic is correct in every normal case (verified by hand below). Edge cases expose five real defects, listed first. No case produced `NaN`, `Infinity`, `undefined` or a blank crash.

## Defects found

| ID | Calculator | Input | Expected | Actual | Severity |
|---|---|---|---|---|---|
| C-1 | Life need (Professional demo) | Income `60000.50`, years `10`, mortgage `200000` | About $600,005 + $200,000 = $800,005 (or a clear "whole dollars only" message) | **$240,202,000.** The decimal point is dropped, so 60000.50 becomes 6,000,050, and the years value is silently capped at 40 | High (silent 100x error in a client-facing money estimate) |
| C-2 | Life need | Years `100` | Message that the maximum is 40, or 100 years used | Result uses 40 years with no message ($2,400,000 for $60,000/yr) | Medium (silent change) |
| C-3 | Commission | Premium `1e3` | $1,000 premium, or a "not a number" message | Letters are stripped, so `1e3` becomes `13`: result $26 a month | Low (rare input, but silent) |
| C-4 | Commission | Premium `1.200,50` (European format), or `1111...` (40 digits), or `999999999999` | Format-specific or "too large" message | All three show **"Enter a number greater than 0."**, which is false for the first and wrong for the other two | Medium (the product is bilingual; period-as-thousands is common in Latin America) |
| C-5 | Commission | Own-contract level `150` (%) | Warning: a commission over 100% of premium is impossible | Accepted: shows "Difference: $6,501 a month" | Medium (this is the headline persuasion tool; impossible input produces a bigger "saving") |
| C-6 | All three | Negative values (`-1200`, `-40`, `-20`, `-60000`) | Rejected or shown as negative | The minus sign is silently dropped and the number used as positive | Low |
| C-7 | Life need | `999999999999` income, 99 years | A sanity limit | Shows **$40,999,999,999,959** with no cap (commission and compare calculators do cap and explain) | Low |

Consistency note: the commission calculator handles decimals correctly (`1200.50` gives $2,431, hand check 1,200.50 x 40.5% x 5 = $2,431) and the life calculator does not. They appear to use different number parsers.

## 1. Commission calculator (home page, "Do the math with your own numbers")

Formula, confirmed from results: monthly commission = premium x level % x policies sold per month. "With your own office" = own-contract commission minus the monthly plan price. Hand check of the baseline: 1,200 x 40% x 5 = **$2,400**; 1,200 x 80% x 5 = $4,800 - $99 = **$4,701**; difference **$2,301**. All three match what the page shows.

Field rules observed: policies must be a whole number 0 to 999 ("Enter a whole number from 0 to 999."); price must be above 0 (so a zero price shows "Enter a number greater than 0."; this also means the tool cannot model a free tier); the result only appears when all five fields are valid ("Fill in the five fields to see the result.").

Good behavior: the calculator shows **negative** differences honestly ("Difference: -$2,499 a month" when own contracts pay less than the agency, "-$99" when levels are equal). That makes the tool more credible than one that only ever shows a gain.

| Case | Inputs in field order | What the page showed |
|---|---|---|
| baseline | 1200 , 40 , 80 , 5 , 99 | With your agency: $2,400 a month / With your own office, after its monthly price: $4,701 a month / Difference: $2,301 a month |
| own commission lower than agency | 1200 , 80 , 40 , 5 , 99 | With your agency: $4,800 a month / With your own office, after its monthly price: $2,301 a month / Difference: -$2,499 a month |
| equal levels | 1200 , 50 , 50 , 5 , 99 | With your agency: $3,000 a month / With your own office, after its monthly price: $2,901 a month / Difference: -$99 a month |
| plan price larger than gain | 1200 , 40 , 42 , 1 , 500 | With your agency: $480 a month / With your own office, after its monthly price: $4 a month / Difference: -$476 a month |
| zero policies | 1200 , 40 , 80 , 0 , 99 | With your agency: $0 a month / With your own office, after its monthly price: -$99 a month / Difference: -$99 a month |
| zero price | 1200 , 40 , 80 , 5 , 0 | Enter a number greater than 0. |
| zero agency % | 1200 , 0 , 80 , 5 , 99 | With your agency: $0 a month / With your own office, after its monthly price: $4,701 a month / Difference: $4,701 a month |
| one field blank (price) | 1200 , 40 , 80 , 5 , (blank) | (no result shown: stays on the prompt) |
| percent over 100 | 1200 , 40 , 150 , 5 , 99 | With your agency: $2,400 a month / With your own office, after its monthly price: $8,901 a month / Difference: $6,501 a month |
| percent 100 both | 1200 , 100 , 100 , 5 , 99 | With your agency: $6,000 a month / With your own office, after its monthly price: $5,901 a month / Difference: -$99 a month |
| negative premium | -1200 , 40 , 80 , 5 , 99 | With your agency: $2,400 a month / With your own office, after its monthly price: $4,701 a month / Difference: $2,301 a month |
| negative percent | 1200 , -40 , 80 , 5 , 99 | With your agency: $2,400 a month / With your own office, after its monthly price: $4,701 a month / Difference: $2,301 a month |
| letters | abc , 40 , 80 , 5 , 99 | (no result shown: stays on the prompt) |
| thousands comma | 1,200 , 40 , 80 , 5 , 99 | With your agency: $2,400 a month / With your own office, after its monthly price: $4,701 a month / Difference: $2,301 a month |
| european format 1.200,50 | 1.200,50 , 40 , 80 , 5 , 99 | Enter a number greater than 0. |
| decimals | 1200.50 , 40.5 , 80.25 , 5 , 99.99 | With your agency: $2,431 a month / With your own office, after its monthly price: $4,717 a month / Difference: $2,286 a month |
| spaces and dollar sign |  $1200  , 40 , 80 , 5 , 99 | With your agency: $2,400 a month / With your own office, after its monthly price: $4,701 a month / Difference: $2,301 a month |
| huge numbers | 999999999999 , 40 , 80 , 999999 , 99 | Enter a number greater than 0. / Enter a whole number from 0 to 999. |
| very long string | 1111111111111111111111111111111111111111 , 40 , 80 , 5 , 99 | Enter a number greater than 0. |
| fractional policies | 1200 , 40 , 80 , 2.5 , 99 | Enter a whole number from 0 to 999. |
| scientific notation | 1e3 , 40 , 80 , 5 , 99 | With your agency: $26 a month / With your own office, after its monthly price: -$47 a month / Difference: -$73 a month |

## 2. Plan comparison (home page, "What you pay for separately today, already in your office")

Adds up what the visitor pays today for five services, then is meant to compare with the chosen plan. When Starter is chosen, the appointments field is **disabled** (Starter does not include it) and its amount is excluded from the total, with the note "The Essential template includes this; the plan you chose does not, so it is left out of the result." Hand check: 20+15+40+10+10 = 95 for Essential; 85 for Starter (10 excluded). Both match.

Every result that appears ends with **"Prices aren't published yet."**, so no comparison is ever completed (see [06-ux-and-conversion.md](06-ux-and-conversion.md), finding F-01). Amounts above 100,000 get a clear message ("Enter a number from 0 to 100,000.").

| Case | Inputs in field order | What the page showed |
|---|---|---|
| all five, Starter | 20 , 15 , 40 , 10 , 10 [Starter] | The Essential template includes this; the plan you chose does not, so it is left out of the result. / What you pay today for what you filled in / $85/mo / Prices aren't published yet. |
| all five, Essential | 20 , 15 , 40 , 10 , 10 [Essential] | What you pay today for what you filled in / $95/mo / Prices aren't published yet. |
| only one field | 25 , (blank) , (blank) , (blank) , (blank) [Starter] | The Essential template includes this; the plan you chose does not, so it is left out of the result. / What you pay today for what you filled in / $25/mo / Prices aren't published yet. |
| no fields, Starter chosen | (blank) , (blank) , (blank) , (blank) , (blank) [Starter] | The Essential template includes this; the plan you chose does not, so it is left out of the result. |
| only appointments field, Starter (not included) | (blank) , (blank) , (blank) , 10 , (blank) [Starter] | The Essential template includes this; the plan you chose does not, so it is left out of the result. |
| letters | abc , (blank) , (blank) , (blank) , (blank) [Essential] | (no result shown: stays on the prompt) |
| negative | -20 , 15 , (blank) , (blank) , (blank) [Essential] | What you pay today for what you filled in / $35/mo / Prices aren't published yet. |
| decimals | 19.99 , 14.5 , (blank) , (blank) , (blank) [Essential] | What you pay today for what you filled in / $34.49/mo / Prices aren't published yet. |
| huge | 99999999999 , (blank) , (blank) , (blank) , (blank) [Essential] | Enter a number from 0 to 100,000. |
| comma | 1,200 , (blank) , (blank) , (blank) , (blank) [Essential] | What you pay today for what you filled in / $1,200/mo / Prices aren't published yet. |

## 3. Life insurance need (Professional demo, `/demo/professional/calculator/`)

Formula, confirmed: need = income x years + mortgage + other debts + education + final expenses; shown result = need minus (savings + existing insurance), floored at $0. Baseline hand check: 60,000 x 10 = 600,000 + 200,000 + 10,000 + 50,000 + 15,000 = 875,000; minus (50,000 + 100,000) = **$725,000**. Matches.

Good behavior: when assets exceed needs the result floors at $0 and still shows the working ("$160,000 in needs minus $1,400,000 you already have"), and the page states it "runs only in your browser: nothing is sent or saved". Blank fields count as 0.

| Case | Inputs in field order | What the page showed |
|---|---|---|
| baseline | 60000 , 10 , 200000 , 10000 , 50000 , 15000 , 50000 , 100000 | $725,000 / $875,000 in needs minus $150,000 you already have |
| assets exceed needs | 30000 , 5 , 0 , 0 , 0 , 10000 , 900000 , 500000 | $0 / $160,000 in needs minus $1,400,000 you already have |
| all zero | 0 , 0 , 0 , 0 , 0 , 0 , 0 , 0 | $0 / $0 in needs minus $0 you already have |
| all blank | (blank) , (blank) , (blank) , (blank) , (blank) , (blank) , (blank) , (blank) | $0 / $0 in needs minus $0 you already have |
| years zero | 60000 , 0 , 200000 , 0 , 0 , 0 , 0 , 0 | $200,000 / $200,000 in needs minus $0 you already have |
| negative income | -60000 , 10 , 0 , 0 , 0 , 0 , 0 , 0 | $600,000 / $600,000 in needs minus $0 you already have |
| letters in income | abc , 10 , 200000 , 0 , 0 , 0 , 0 , 0 | $200,000 / $200,000 in needs minus $0 you already have |
| comma format | 60,000 , 10 , 200,000 , 0 , 0 , 0 , 0 , 0 | $800,000 / $800,000 in needs minus $0 you already have |
| decimals | 60000.50 , 10.5 , 200000 , 0 , 0 , 0 , 0 , 0 | $240,202,000 / $240,202,000 in needs minus $0 you already have |
| huge | 999999999999 , 99 , 999999999999 , 0 , 0 , 0 , 0 , 0 | $40,999,999,999,959 / $40,999,999,999,959 in needs minus $0 you already have |
| years 100 | 60000 , 100 , 0 , 0 , 0 , 0 , 0 , 0 | $2,400,000 / $2,400,000 in needs minus $0 you already have |
