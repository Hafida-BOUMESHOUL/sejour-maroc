# Golden Morocco Voyage

Travel agency website: React 19 + Vite frontend, small Express API that emails contact and booking requests through Resend. Available in French, English and Spanish.

## Run locally

```bash
npm install
npm --prefix server install
cp server/.env.example server/.env   # fill in RESEND_API_KEY and CONTACT_EMAIL

npm --prefix server run dev          # API on :3001
npm run dev                          # site on :5173
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Client build, SSR build, then `scripts/prerender.mjs` writes static HTML for every page |
| `npm run check` | Verifies the built pages: titles, descriptions, canonical, hreflang, JSON-LD, assets, sitemap |
| `npm run lint` | ESLint (frontend, server, scripts) |
| `npm test` | Server unit tests (`node --test`) |
| `npm run optimize-images` | Regenerates WebP images in `src/assets/optimized` and the OG image/favicon in `public/` |

## Images

Put the original photo in `src/assets`, run `npm run optimize-images`, and import the generated `-800.webp` (cards) and `-1600.webp` (hero) from `src/assets/optimized`. The originals are not imported anywhere, so they are not shipped.

## URLs and languages

Each language has its own address: French at `/`, English at `/en`, Spanish at `/es`, and trips at `/trip/<id>`, `/en/trip/<id>` and `/es/trip/<id>`. The language comes from the URL, so links can be shared and indexed per language.

## Build output and SEO

`npm run build` prerenders all 45 pages (home and 14 trips, in 3 languages) to static HTML in `dist/`, plus `404.html`. Each page carries its own title, description, canonical URL, `hreflang` alternates and JSON-LD (TravelAgency, FAQPage, TouristTrip, BreadcrumbList). `sitemap.xml` is generated with every page and its alternates. Head metadata is defined once in `src/seo/meta.js` and used both at build time and in the browser.

Adding a trip to `src/data/destinations.js` is enough. Its pages, footer link and sitemap entries are created automatically.
## Deployment

- **Frontend (Vercel):** set `VITE_API_URL` to the API URL.
- **API (Render or similar):** set `RESEND_API_KEY`, `CONTACT_EMAIL`, `NODE_ENV=production` and `FRONTEND_URL` (comma-separated allowed origins). In production the API refuses to start without the first two and rejects browser requests from origins not listed in `FRONTEND_URL`.

## API

`POST /api/contact` and `POST /api/booking` validate input, escape it before building the email, are limited to 10 requests per 15 minutes per IP, and ignore submissions that fill the hidden `website` field. `GET /health` returns `{ "ok": true }`.
