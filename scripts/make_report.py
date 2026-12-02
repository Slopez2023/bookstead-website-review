import base64, html, sys
S = sys.argv[1]
OUT = sys.argv[2]

def img(name):
    return "data:image/jpeg;base64," + base64.b64encode(open(f"{S}/img/{name}.jpg", "rb").read()).decode()

# ---------------------------------------------------------------- findings
# (id, severity, area, title, visitor, evidence, fix, effort)
F = [
 ("1","High","Conversion",
  "There is no price anywhere, and the site's own calculators need one",
  "An agent reads that Bookstead is a flat fee instead of a cut of commission, then looks for the fee. There isn't one. They are asked to join a list for a \"founding monthly price\" with no number attached.",
  ["No product price appears on the home, Templates or Founders pages (I searched for any dollar amount and found none). \"Prices aren't published yet.\" appears in five places.",
   "The commission calculator has a required field, \"What you pay per month for your office ($)\", with the hint \"The monthly price of your plan.\" The visitor has to invent the number the site won't give.",
   "The plan-comparison calculator totals what you pay today correctly (for example $85 a month for Starter) and then ends at \"Prices aren't published yet.\" It never reaches a comparison."],
  "Publish a price, or a ceiling (\"under $X a month\"), or a range. If that is not possible yet, pre-fill the calculators with a clearly labelled example price and say when prices will be announced. Until then, hide the comparison block, since it cannot finish.",
  "Small to medium (a decision, then copy)"),
 ("2","High","Conversion",
  "The site never says \"Florida\" where a visitor decides, and the waitlist does not ask the one thing you need to know",
  "An agent in Texas reads the hero, joins the list, and only later learns that the product is built around Florida licensing. Meanwhile the waitlist page says \"Bookstead may open first in some states; we'll tell you which,\" which suggests it is not Florida-only.",
  ["\"Florida\" appears four times on the home page, all deep in the text (the DFS license check and similar). It is absent from the hero, the page title and the meta description.",
   "The waitlist collects an email address and one consent box. No state, license type (Life, ACA or both), or language.",
   "The Founders page says every application is reviewed and the license checked, but the only thing collected is an email, so choosing 10 founders needs a second round of contact."],
  "Add \"for Florida-licensed agents\" to the hero sub-line, the title and the description. Add optional fields to the waitlist: state, lines sold, preferred language. Make the \"some states\" sentence match what is true.",
  "Small"),
 ("3","Medium","Phone",
  "On phones, the pinned header eats up to 22% of the screen",
  "The yellow launch banner and the navigation stay stuck to the top while the visitor scrolls. On the demo pages there are three stacked bars, and the content is squeezed into what is left.",
  ["Home page on a 390 × 844 phone: pinned header is 105 px (12% of the screen).",
   "Demo pages: pinned header is 185 px (22%), made of the dark demo banner, the yellow \"fictional agent\" bar and the navigation.",
   "The key message, \"we are not taking orders yet\", is set in 12 px type. About 34 other items on the phone home page are also 12 px, and 5 stat labels are 11.2 px."],
  "Let the banners scroll away and keep only the navigation pinned (about 56 px). Raise the banner text to at least 13 px.",
  "Small"),
 ("4","Medium","Phone",
  "The home page is very long on a phone, and the calculator's answer is far from where you type",
  "A visitor on a phone scrolls through about 17 screens. They reach the comparison tool, fill in five boxes, and have to scroll again to find the result.",
  ["Home page height: 14,843 px on a phone (8,865 px on desktop). About 1,480 words, 9 sections, and the same \"I want to be among the first\" button repeated 5 times.",
   "In the comparison tool the inputs sit at 7,069 to 7,673 px, but the result is at about 7,880 px, so 200 to 800 px below the box being typed in."],
  "On phones, pin a slim result bar while the visitor types. Add a short \"jump to\" list under the hero (What you get, Price, Compare, Join). Consider moving the two calculators to their own page.",
  "Medium"),
 ("5","Medium","Speed",
  "A 1.27 MB autoplaying hero video makes the first screen slow on a weak connection",
  "On a slow phone connection the first screen takes over 2 seconds to appear and the main content later still. The video is a blurred skyline behind the headline.",
  ["The video is about 1.27 MB, which is most of the 1.5 MB the home page transfers. Other pages are 200 to 400 KB.",
   "Emulated slow 4G phone (1.6 Mbps, 150 ms delay, 4× slower processor): first content at 2.3 s, largest content at 2.7 s. Google's \"good\" line is 2.5 s. Layout shift was 0, which is good.",
   "Good: for visitors who ask their device to reduce motion, the video is not loaded at all."],
  "Use the still poster image on phones and on data-saver connections, or cut the video to under 400 KB.",
  "Small"),
 ("6","Medium","Understanding",
  "Several panels are written for developers, but the audience is insurance agents",
  "The page is trying to show how a contact travels from the agent's web page to their office. It does this with code: a request line, a JSON file and a config file. The site's own personas include agents who work from WhatsApp and Excel.",
  ["Home page: <code>POST /contact · lang=es</code>, a <code>contact.json</code> block with <code>\"office\": \"dr-0001\"</code>, and an <code>agent-office.config.yaml</code> listing at the end.",
   "Security page: about 13 monospace tags such as <code>isolation: per office · every request</code> and <code>provider_keys: encrypted per office · write-only</code>.",
   "These stay in English on the Spanish pages (5 lines on Security, 1 on Home).",
   "\"FMO\" appears once and is never explained (most agents will know it)."],
  "Replace the code with a simple plain-language diagram: Client fills in your form, You see who agreed to be contacted, You follow up. Keep the code as an optional \"for the curious\" fold-out.",
  "Medium"),
 ("7","Medium","Understanding",
  "There are four offers, and the plan page does not show all of them",
  "A visitor has to understand Starter, Essential, Connect and Professional, plus Extras. They are told Professional is not for sale, with no date or price, yet it has the most polished demo and a prominent button.",
  ["\"Connect\" (for agents who already have a website) appears only on the home page. The Templates page, which explains the plans, does not mention it.",
   "The Professional demo is the most impressive page on the site, and its banner says \"which isn't for sale yet. It has no date or price.\" A prospect may want it and be disappointed.",
   "What is good: Starter vs Essential is clearly explained, with a side-by-side table."],
  "Show Connect on the Templates page. Label the Professional demo as a preview on the button itself, and put it below the two plans you can actually buy.",
  "Small"),
 ("8","Medium","Navigation",
  "Pressing Back on the home page sends you to the top",
  "A visitor scrolls to the plans, opens a demo, presses Back, and lands at the top of a 14,800 px page. They have to find their place again.",
  ["Test: scroll to 3,000 px on the home page, open Security, press Back. Scroll position afterwards: 0.",
   "Good: page titles update on every navigation, and the \"See the plans\" link lands with the heading clear of the header."],
  "Turn on scroll restoration in the site's router.",
  "Small"),
 ("9","Medium","Demo",
  "The demo stops short of the two things agents care about most",
  "The commissions view is the headline benefit, and the page-to-office handoff is the core promise. A visitor can try neither.",
  ["In the \"Try the office\" demo, the Money tab is locked: \"They stay hidden in this demo.\"",
   "Every demo page form ends in a single disabled button labelled \"Demo form\". It is a disabled button with an unclear name, so it reads as broken, and nothing happens when you try to send.",
   "Good: the rest of the office demo works. Inbox, pipeline, documents, indicators and a contact record all respond, and the personas explain who each setup suits."],
  "Show a fictional commission statement in the Money tab. Make the demo form's button work and show a message such as \"In the live product this lands in Daniel's inbox\" with the entry appearing in the demo inbox.",
  "Medium"),
 ("10","Medium","Sharing",
  "Shared links will look bare in WhatsApp and social apps",
  "An agent who likes the site sends the link to a colleague on WhatsApp and the preview shows no image and no useful description.",
  ["No Open Graph or Twitter card tags and no canonical link on any page.",
   "Six pages (Office, Templates, Security, Founders, What's new, Waitlist) share the same generic meta description."],
  "Add a title, description and share image to every page, with a different description for each page.",
  "Small"),
 ("11","Medium","Brand",
  "The logo is still provisional",
  "Visitors see a logo the team already says will change.",
  ["The icon files are named \"provisional\" and the What's new entry about the rename says the final logo is still being prepared."],
  "Plan the swap for every place it appears: header, favicon, Apple touch icon, share image, demo pages and email templates.",
  "Medium"),
 ("12","Launch","Search",
  "The whole site is blocked from search engines and has no sitemap",
  "Nothing here affects visitors today. It will matter the day you launch.",
  ["Both a <code>noindex</code> meta tag and an <code>X-Robots-Tag: noindex</code> response header are set on every page. <code>/sitemap.xml</code> returns 404."],
  "At launch, remove both noindex settings (the header is set at the host, not in the page, so it is easy to miss) and publish a sitemap.",
  "Small (launch day)"),
 ("13","Low","Access",
  "Keyboard and screen-reader rough edges",
  "Mostly invisible to mouse users, but they affect people who rely on a keyboard.",
  ["On the phone menu, pressing Esc did not close it.",
   "After moving to a new page, focus lands on the top of the page instead of the new heading.",
   "Automated scan (19 pages, English and Spanish): no serious or critical issues. Three minor ones: a side panel nested in another landmark (14 pages), content outside any landmark (22 page views), and two sections on Templates sharing a label.",
   "On phones, footer links are 16 to 20 px tall and the plan radio buttons are 16 px, below the 24 px target in WCAG 2.2."],
  "Close the menu on Esc, move focus to the page heading on navigation, and add padding to footer links and radio labels.",
  "Small"),
 ("14","Low","Content",
  "What's new is out of order",
  "Visitors checking progress see dates that jump around.",
  ["Entries run Nov 23, 23, 23, <b>25</b>, 23, 21, 18. The newest note, the rename on Nov 25, sits in the middle."],
  "Sort newest first.",
  "Small"),
 ("15","Low","Truth",
  "A few claims need proof before they are repeated publicly",
  "These are not wrong, but nothing outside the team can check them yet.",
  ["\"54 combinations per template tested for contrast\", the cross-office attack tests, and the 13 security layers cannot be verified from outside. The Security page says it describes the service \"as designed\" and that an independent review comes before the first office opens. Keep that wording.",
   "The hero line \"keep 100% of your commissions\" is true of Bookstead's cut. It is only true of an agent's whole income if they hold their own carrier contracts, which the calculator mentions much further down. Consider a short qualifier in the hero."],
  "Keep the \"as designed\" wording until the review is done, and add a short qualifier to the hero line.",
  "Small"),
]

SEV = {"High":"h","Medium":"m","Low":"l","Launch":"la"}

def li(items):
    return "".join(f"<li>{x}</li>" for x in items)

cards = ""
for (i, sev, area, title, visitor, ev, fix, eff) in F:
    cards += f"""
<article class="card" id="f{i}">
  <div class="top"><span class="num">{i}</span><span class="tag {SEV[sev]}">{sev}</span><span class="area">{area}</span></div>
  <h3>{title}</h3>
  <p class="v"><b>What the visitor feels.</b> {visitor}</p>
  <p class="lab">What I measured</p>
  <ul>{li(ev)}</ul>
  <p class="fix"><b>Fix.</b> {fix} <span class="eff">Effort: {eff}.</span></p>
</article>"""

rows = "".join(
    f'<tr><td><a href="#f{i}">{i}</a></td><td>{t}</td><td><span class="tag {SEV[s]}">{s}</span></td><td>{a}</td><td>{e.split(" (")[0]}</td></tr>'
    for (i, s, a, t, v, ev, f, e) in F)

HTML = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bookstead Website Review</title>
<style>
:root{{color-scheme:light dark;--fg:var(--foreground,light-dark(#16202b,#e8edf2));--mut:var(--muted-foreground,light-dark(#5a6672,#9aa6b2));--bd:var(--border,light-dark(#d9dee3,#2b353f));--pn:var(--card,light-dark(#f5f7f9,#161d24));--bg:var(--background,light-dark(#fff,#0f1419));--acc:var(--chart-1,#3b7ea1);--bad:#c8372d;--wrn:#c98a1b;--ok:#2f8f5b;--r:var(--radius,8px)}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0 auto;max-width:900px;padding:12px;font:15px/1.5 var(--font-sans,system-ui,sans-serif);color:var(--fg);background:var(--bg)}}
h1{{font-size:30px;line-height:1.1;letter-spacing:-.02em;margin:0 0 6px}}
h2{{font-size:20px;margin:38px 0 10px;letter-spacing:-.01em}}
h3{{font-size:17px;line-height:1.3;margin:6px 0 8px}}
p{{margin:0 0 10px}}
code{{font:12.5px var(--font-mono,ui-monospace,monospace);background:var(--pn);padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}}
.sub,.note{{color:var(--mut)}}.note{{font-size:13px}}
.verdict{{border:1px solid var(--bd);border-radius:var(--r);padding:16px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center}}
.big{{font-size:46px;font-weight:800;line-height:1;text-align:right}}.big small{{display:block;font-size:12px;font-weight:500;color:var(--mut);margin-top:4px}}
.row{{display:grid;grid-template-columns:140px minmax(0,1fr) 34px 1fr;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--bd);font-size:14px}}
.tr{{height:10px;background:var(--bd);border-radius:3px}}.fl{{height:100%;border-radius:3px;background:var(--acc)}}
.n{{text-align:right;font-weight:700}}.why{{color:var(--mut);font-size:13px}}
.journey{{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px}}
.st{{border:1px solid var(--bd);border-radius:var(--r);padding:12px;border-top:4px solid var(--wrn)}}
.st.r{{border-top-color:var(--bad)}}.st.g{{border-top-color:var(--ok)}}
.st h3{{margin:0 0 6px;font-size:15px}}.st p{{font-size:13.5px;margin:0 0 6px}}.st .w{{color:var(--ok)}}.st .p{{color:var(--bad)}}
.scroll{{overflow-x:auto}}
table{{border-collapse:collapse;width:100%;font-size:14px}}
th,td{{text-align:left;padding:7px 8px;border-bottom:1px solid var(--bd);vertical-align:top}}th{{color:var(--mut);font-weight:500}}
td a{{color:var(--acc);font-weight:700}}
.card{{border:1px solid var(--bd);border-radius:var(--r);padding:14px 16px;margin-bottom:12px}}
.top{{display:flex;gap:8px;align-items:center;flex-wrap:wrap}}
.num{{font-weight:800;color:var(--mut)}}.area{{font-size:13px;color:var(--mut)}}
.tag{{display:inline-block;font-size:12px;font-weight:700;padding:1px 8px;border-radius:4px;color:#fff}}
.tag.h{{background:var(--bad)}}.tag.m{{background:var(--wrn)}}.tag.l{{background:#6b7785}}.tag.la{{background:var(--acc)}}
.lab{{font-size:12px;font-weight:700;color:var(--mut);margin:8px 0 4px;text-transform:none}}
.card ul{{margin:0 0 8px;padding-left:18px}}.card li{{margin-bottom:5px;font-size:14px}}
.fix{{background:var(--pn);border-radius:6px;padding:10px 12px;font-size:14px;margin:8px 0 0}}.eff{{color:var(--mut)}}
.shots{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;align-items:start}}
figure{{margin:0}}figure img{{width:100%;height:auto;border:1px solid var(--bd);border-radius:6px;display:block}}
figcaption{{font-size:13px;color:var(--mut);margin-top:6px}}
.cols{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 28px}}
ul.plain{{margin:0;padding-left:18px}}ul.plain li{{margin-bottom:5px;font-size:14px}}
@media(max-width:640px){{.verdict{{grid-template-columns:minmax(0,1fr)}}.big{{text-align:left}}.cols{{grid-template-columns:minmax(0,1fr)}}.row{{grid-template-columns:110px minmax(0,1fr) 30px}}.row .why{{grid-column:1/-1}}}}
</style>
</head>
<body>

<h1>Bookstead website review</h1>
<p class="sub">mybookstead.com · reviewed December 2, 2026 · all 19 pages, English and Spanish, phone, tablet and desktop</p>

<div class="verdict">
  <div>
    <h3 style="margin-top:0">The site is well built and honest. Its biggest problems are about winning the visitor, not technical bugs.</h3>
    <p style="margin:0">Nothing is broken. But a first-time agent faces four obstacles: no price, no clear signal that it is Florida-only, a long and heavy phone experience, and developer-style explanations. These cost sign-ups. My first quick pass scored the site 90; this deeper pass, which tested it as a visitor would, lowers that to 83.</p>
  </div>
  <div class="big">83<small>out of 100 (my rating)</small></div>
</div>

<h2>Scores and why</h2>
<div id="scores"></div>
<p class="note">Scores are my judgment from the evidence below, not an automated metric.</p>

<h2>A visitor's path, and where it hurts</h2>
<div class="journey">
 <div class="st"><h3>1. Land</h3><p class="w">Clear headline, bilingual, honest launch banner.</p><p class="p">No mention of Florida. Heavy header and 1.27 MB video on phones. See 2, 3, 5.</p></div>
 <div class="st"><h3>2. Understand</h3><p class="w">Plain-language sections on what each plan includes and what Bookstead will not do.</p><p class="p">Code-style panels, four offers. See 6, 7.</p></div>
 <div class="st r"><h3>3. Judge the cost</h3><p class="w">The idea (flat fee, no commission cut) is stated well.</p><p class="p">There is no price, and the calculators need one. See 1, 4.</p></div>
 <div class="st g"><h3>4. Trust</h3><p class="w">Honest limits, strict security setup, no trackers, consent built in.</p><p class="p">Provisional logo, unproven claims. See 11, 15.</p></div>
 <div class="st"><h3>5. Join</h3><p class="w">Form validates well and asks for explicit consent.</p><p class="p">Only collects an email. See 2.</p></div>
 <div class="st"><h3>6. Come back or share</h3><p class="w">Titles update, language is remembered.</p><p class="p">Back loses your place, link previews are bare. See 8, 10.</p></div>
</div>

<h2>Evidence you can see</h2>
<div class="shots">
 <figure><img src="{img('hp-0')}" alt="Phone view of the home page top"><figcaption>Phone, first screen. Two lines of banner plus the navigation take 105 px. The word Florida is not on this screen (finding 2, 3).</figcaption></figure>
 <figure><img src="{img('demo-phone-0')}" alt="Phone view of a demo page showing three stacked bars"><figcaption>Phone, any demo page. Three stacked bars take 185 px, 22% of the screen, before any content (finding 3).</figcaption></figure>
 <figure style="grid-column:1/-1"><img src="{img('hd-5300')}" alt="Desktop view of pricing area showing Prices aren't published yet"><figcaption>Desktop, plan cards. Where a price should be: "Prices aren't published yet." (finding 1).</figcaption></figure>
</div>

<h2>All findings at a glance</h2>
<div class="scroll"><table>
<thead><tr><th>#</th><th>Finding</th><th>Severity</th><th>Area</th><th>Effort</th></tr></thead>
<tbody>{rows}</tbody></table></div>

<h2>The findings in detail</h2>
{cards}

<h2>Suggested order of work</h2>
<div class="scroll"><table>
<thead><tr><th>When</th><th>What</th><th>Findings</th></tr></thead>
<tbody>
<tr><td><b>This week</b><br><span class="note">decisions and copy, no engineering</span></td><td>Decide how to show price. Add "Florida-licensed agents" to hero, title and description. Add state, lines and language to the waitlist. Show Connect on Templates. Sort What's new.</td><td>1, 2, 7, 14</td></tr>
<tr><td><b>Before launch</b><br><span class="note">small engineering</span></td><td>Make banners scroll away on phones. Restore scroll on Back. Use the poster instead of the video on phones. Add share tags and per-page descriptions. Replace code panels with plain diagrams. Make the demo form and Money tab work. Fix Esc, focus and tap sizes.</td><td>3, 5, 6, 8, 9, 10, 13</td></tr>
<tr><td><b>Launch day</b></td><td>Remove both noindex settings. Publish a sitemap. Swap in the final logo everywhere.</td><td>11, 12</td></tr>
<tr><td><b>Later</b></td><td>Pin a result bar on phones or split calculators onto their own page. Add proof for the contrast and security claims, then state them as fact.</td><td>4, 15</td></tr>
</tbody></table></div>

<h2>What holds up and is worth protecting</h2>
<div class="cols">
<ul class="plain">
<li>Both calculators are correct. Example: 5 policies at $1,200, 40% vs 80% commission, minus $99, gives $2,400 vs $4,701, a $2,301 difference</li>
<li>The plan comparison correctly leaves out the appointments line when Starter is chosen, since Starter does not include it</li>
<li>Text over the hero video stays readable: worst-case contrast measured 6.9:1 (4.5:1 is required)</li>
<li>No page contains console errors, failed requests or sideways scrolling at phone, tablet or desktop width; layout shift is 0</li>
</ul>
<ul class="plain">
<li>"No trackers" is true: every request goes to mybookstead.com only, and the security policy blocks anything else</li>
<li>Spanish is complete on every page I compared, apart from the code-style tags in finding 6 and one hidden anti-spam label</li>
<li>Insurance guides are accurate and cautious: Open Enrollment "usually" starts Nov 1 and the end date is left to HealthCare.gov; special enrollment is 60 days; cost-sharing reductions apply to Silver plans only</li>
<li>Waitlist rejects a bad email and an unticked consent box, and keyboard tab order is sensible with visible focus</li>
</ul>
</div>

<h2>How I tested and what I did not</h2>
<p><b>Tested:</b> all 19 pages at 390, 768 and 1280 px; automated accessibility scan (axe-core, WCAG 2.2 AA) in English and Spanish; real clicks through the office demo, calculators, waitlist validation, mobile menu, Back button and keyboard; hero contrast measured by pixel sampling; slow-4G phone load emulation; and a read of every claim on the main pages against the others.</p>
<p><b>Not covered:</b> a real waitlist submission (I did not add an entry to your list) and email delivery; screen-reader testing; real phones; whether the Spanish reads naturally to a native speaker; and the claims in finding 15 that can only be proven by the team. I used direct browser scripts instead of installing the five open-source review skills, so there are no Lighthouse scores.</p>

<script>
{{
const s=[["Logic and flow",80,"Everything works, but the calculators dead-end, Back loses your place and the demo form is disabled"],
["Truth",86,"Consistent and cautious; a few claims cannot be checked from outside"],
["UI",90,"Clean, consistent, no overflow at any width"],
["UX",72,"No price, Florida unclear, heavy phone header, long page, code-style panels"],
["Visual design",90,"Strong and distinctive; the video costs more than it adds"],
["Branding and theme",76,"Provisional logo, no share previews"],
["Technical",84,"Excellent security and accessibility; slow-4G load 2.7 s, noindex to remove"]];
document.getElementById("scores").innerHTML=s.map(([n,v,w])=>`<div class="row"><span>${{n}}</span><div class="tr"><div class="fl" style="width:${{v}}%"></div></div><span class="n">${{v}}</span><span class="why">${{w}}</span></div>`).join("");
}}
</script>
</body>
</html>"""
open(OUT, "w").write(HTML)
print("written", len(HTML)//1024, "KB")
