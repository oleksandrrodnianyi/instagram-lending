# Likes Scanner for Instagram — landing

Static multilingual landing for the Likes Scanner for Instagram Chrome extension, hosted on Vercel at https://likesscanner.com (every push to `main` deploys).

## Languages

- English is the default and lives at `/` (also `x-default` for search engines).
- Every other language lives in its own folder: `/ru`, `/es`, `/de`, … The list is in `src/locales.mjs`; a language is published only when `i18n/<code>.json` exists.
- Each page has `<html lang>`, its own canonical URL, `hreflang` links to all languages, translated title/description, Open Graph tags and JSON-LD (SoftwareApplication + FAQ). `sitemap.xml` lists every language with alternates.
- Arabic pages are rendered right-to-left.

## Editing text

1. Change the English source in `i18n/en.json`, then the same keys in the other `i18n/*.json` files.
2. Run `node scripts/build.mjs` (Node 18+, no dependencies). It regenerates `index.html`, `<lang>/index.html`, `sitemap.xml` and `robots.txt`, and lists any keys a translation is missing (those fall back to English).
3. Commit the generated files too: Vercel serves the repository as is, without a build step.

Layout and styles: `src/page.mjs` and `src/style.css`. Do not edit the generated `index.html` files by hand.

## Other files

- `privacy.html` — privacy policy (English, with the Russian version below), served at `/privacy`
- `terms.html`, `refund.html` — terms and refund policy (English), served at `/terms` and `/refund`; Paddle checks them when approving the site
- `shots/<code>/` — localized screenshots on demo data (webp + og.jpg); how to regenerate: `screenshots/README.md`
- `consent.js` — cookie notice and Google Analytics (`G-W0F7JDEMZ8`). Google is loaded only after the visitor agrees and only on likesscanner.com. Used by every page, including `privacy.html`, `terms.html` and `refund.html`; texts are the `cookies` keys in `i18n/*.json`
- `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-*.png`, `site.webmanifest` — site icons
- `vercel.json` — clean URLs without `.html`

Before release, fill in:
- in `privacy.html` — the effective date, the data contact email and the developer name;
- the Paddle checkout link on the “Get Pro” buttons and the Chrome Web Store link on the “Install” buttons (in `src/page.mjs`).

Likes Scanner for Instagram is an independent tool, not affiliated with Instagram or Meta Platforms, Inc.
