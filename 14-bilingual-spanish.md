# 14. Bilingual (English / Spanish)

Bilingual support is a core promise ("In English and Spanish"). Method: every page loaded in English, then with `?lang=es`; visible text lines compared line by line; titles, H1s, `<html lang>` and meta descriptions compared; language behavior tested across navigation, reload, back button and browser locale.

## Parity: strong

Every one of the 19 pages has **exactly the same number of visible text lines in both languages**, and the Spanish `<title>` and `<h1>` are translated on every page except where the text is a person's name. Spanish is not a thin translation of a few headlines. Example: the home page is 198 lines in each language.

| Page | EN lines | ES lines | Spanish `<title>` | Title | `<html lang>` | Meta description in Spanish view | Lines identical to English (excluding the name "Daniel Rivera") |
|---|---|---|---|---|---|---|---|
| / | 198 | 198 | Bookstead: tu agencia, funcionando | translated | es | English | POST /contact · lang=es; consent: call ✓ text ✗ whatsapp ✓; office: dr-0001 · ow |
| /office/ | 136 | 136 | Prueba la oficina · Bookstead | translated | es | English | danielrivera · office |
| /templates/ | 77 | 77 | Plantillas · Bookstead | translated | es | English | none |
| /security/ | 124 | 124 | Seguridad · Bookstead | translated | es | English | sign_in: own account; isolation: per office · every request; provider_keys: encr |
| /founders/ | 56 | 56 | Agentes fundadores · Bookstead | translated | es | English | founding_places |
| /whats-new/ | 52 | 52 | Novedades · Bookstead | translated | es | English | none |
| /waitlist/ | 28 | 28 | Lanzamiento previsto: enero de 2027 · Bookstead | translated | es | English | Leave empty |
| /demo/professional/ | 144 | 144 | Daniel Rivera · Professional demo | same | es | English | none |
| /waitlist/privacy/ | 23 | 23 | Cómo usamos tu correo · Bookstead | translated | es | English | none |
| /demo/essential/ | 144 | 144 | Daniel Rivera · Essential demo | same | es | English | none |
| /demo/card/ | 99 | 99 | Daniel Rivera · Starter demo | same | es | English | none |
| /demo/professional/guides/ | 67 | 67 | Guías · Daniel Rivera · Professional demo | translated | es | English | none |
| /demo/professional/calculator/ | 69 | 69 | Calculadora · Daniel Rivera · Professional demo | translated | es | English | none |
| /demo/professional/appointment/ | 84 | 84 | Cita · Daniel Rivera · Professional demo | translated | es | English | none |
| /demo/professional/life/ | 93 | 93 | Seguro de vida · Daniel Rivera · Professional demo | translated | es | English | none |
| /demo/professional/aca/ | 93 | 93 | Planes del Mercado (ACA) · Daniel Rivera · Professional demo | translated | es | English | none |
| /legal/privacy/ | 16 | 16 | Aviso de privacidad (ejemplo) | translated | es | English | none |
| /demo/professional/life/term-vs-permanent/ | 77 | 77 | Vida a término frente a vida permanente · Daniel Rivera · Professional demo | translated | es | English | none |
| /demo/professional/aca/subsidies-and-dates/ | 76 | 76 | Subsidios y fechas de ACA · Daniel Rivera · Professional demo | translated | es | English | none |

## What stays in English in the Spanish view

1. **Code-style labels** on the home page (`POST /contact · lang=es`, `consent: call ✓ text ✗ whatsapp ✓`, `office: dr-0001 · owner only`, `pipeline: aca → contacted`, `contact.json · demo`) and on the Security page (`sign_in: own account`, `isolation: per office · every request`, `provider_keys: encrypted per office · write-only`, `access_log: every access recorded`, `backups: daily · per office`). These are readable English sentences, not just code, so a Spanish-only reader meets English there.
2. **The meta description is English on every page in Spanish view** (`<meta name="description">` is identical to the English one). It is invisible to visitors but it is what a search result or a WhatsApp preview shows.
3. The waitlist's off-screen spam-trap field label, "Leave empty". It is hidden and `aria-hidden`, so this has no visitor impact.

## How the language is chosen and kept

| Test | Result |
|---|---|
| Open `/` with no parameter | English |
| Open `/?lang=es` | Spanish; `<html lang="es">` |
| Click the EN/ES toggle | URL becomes `/?lang=es` and the page switches without reload |
| Click a nav link while in Spanish | Keeps Spanish; link goes to `/security/?lang=es` (the parameter is carried on every link) |
| Spanish, then press Back | Stays Spanish |
| Open `/security/` directly (no parameter) after being in Spanish | **English.** Nothing is remembered: no cookie, no localStorage, no sessionStorage (all empty after using Spanish) |
| Browser set to `es-US` or `es-MX`, open `/` | **English.** The site does not read the browser's language |

Consequences:
- A Spanish-speaking agent whose phone is set to Spanish always lands on English first and has to notice the EN/ES toggle (it is visible in the header on every page, which helps). On a site whose selling point is bilingual service, a language prompt or automatic detection is a cheap conversion gain.
- Anyone who shares a Spanish page must share the link with `?lang=es`. A link copied from the address bar after toggling already contains it, so this works naturally; a link typed from memory does not.
- Storing no preference is consistent with the "no trackers, no cookies" claim, and is a legitimate privacy-first choice. The trade-off is only the missing first-visit detection. Browser language detection (reading `Accept-Language` or `navigator.language`) needs no cookie.

## Search implications

There is no `hreflang` annotation, no separate Spanish URL and no canonical tag. Spanish content lives at the same path with a query parameter, which search engines generally treat as a duplicate of the English page. See [12-seo-and-sharing.md](12-seo-and-sharing.md). Because the site is currently set to `noindex`, this does not matter until launch.

## Not assessed

Whether the Spanish reads naturally to a native speaker, whether regional vocabulary suits Florida's Spanish-speaking communities (for example Cuban, Puerto Rican, Colombian, Venezuelan), and whether the legal and consent texts have been reviewed by someone qualified in both languages. A native-speaker review is recommended before launch because the consent and notice texts have legal weight.

## Backlog items from this topic

F-06 (no language detection, English meta description in Spanish view). See [01-priority-backlog.md](01-priority-backlog.md).
