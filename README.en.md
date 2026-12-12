# Lansui Tea Atelier · 岚穗茶序

中文版见 [README.md](README.md)

The website of Lansui, a fictional tea brand — "from the mountains, into everyday life". A complete brand site: story, product lines, journal, downloadable guides and partnership contact, built as a server-rendered Next.js site.

**Live demo**: https://tea.lazysudo.cn

![Lansui Tea Atelier](images/og.png)

## Contents

- **Home** — brand story, signature products, tea ritual, journal highlights
- **About** — origin, craft and the people behind the brand
- **Products** — four teas with individual pages (green, black, oolong-style cold brew, jasmine), plus gift sets
- **Journal** — brand stories and seasonal notes, with category filtering
- **Downloads** — product guide and partner guide (PDF)
- **Contact** — partnership and retail inquiries
- **Privacy / Terms** — standard policy pages

## Repository contents

- `source/` — **the full Next.js source code** of the site (App Router front end, admin console, API routes, auth and SQLite data layer). Run it with `npm install && npm run dev` inside `source/`. The admin account is seeded on first start: set `ADMIN_PASSWORD` to choose the initial password, or one is generated randomly and printed once in the server log; the first sign-in always forces a password change. There is no hardcoded demo credential.
- The repository root mirrors the production build of the live site:

  - Page HTML for every public route (`index.html`, `about/`, `products/`, `news/`, `downloads/`, `contact/`, `privacy/`, `terms/`)
  - `_next/static/` — the build's CSS and JavaScript chunks
  - `images/` — the brand's SVG artwork and social image
  - `downloads/` — the two PDF guides served by the site

Font subset files from the build are not included; the live site serves the complete experience. The export uses absolute `/_next/…` asset paths, so opening `index.html` by double-clicking will not render correctly — use the live demo, or serve this folder locally (for example `npx serve .`) and open it over HTTP.

## Tech stack

Next.js (App Router, server-rendered) · React · Noto Serif SC

## Disclaimer

Portfolio demo project. "Lansui Tea Atelier" is a fictional brand; all products, stories and data are invented for demonstration.
