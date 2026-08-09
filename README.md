# frontend9 — AXIOM storefront

An awwwards-leaning storefront for the same backend the other frontends use
(`https://backend.webschema.online`). The visual language borrows from Apple —
oversized type, generous whitespace, one accent colour used sparingly — and the
commerce mechanics from Shopify: a mega-nav, quick-add on the product card, a
slide-over bag, and a two-step checkout.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → build/
npm run lint
```

## How it is put together

| Area | Where |
| --- | --- |
| Design tokens (colour, type scale, spacing, easing) | `tailwind.config.js` |
| Base styles, buttons, fields, surfaces, motion helpers | `src/index.css` |
| Brand name, nav, footer, editorial copy | `src/data/site.js` |
| API layer (RTK Query) | `src/redux/queries/` |
| Price/image/cart helpers — the single source of truth | `src/utils/product.js` |
| Motion primitives | `src/components/motion/` |

The default Tailwind palette is **replaced**, not extended, so a stray
`text-gray-500` fails loudly instead of quietly going off-brand. The whole site
runs on one neutral ramp (`paper` / `ink`) plus `accent` for sale and urgency.

### Rebranding

Everything customer-facing that is not product data lives in `src/data/site.js`
(name, tagline, contact details, nav, footer, manifesto, testimonials, FAQ).
Change the palette in `tailwind.config.js` and the typefaces in `index.html`,
and the storefront is re-skinned without touching a component.

## Motion

- **Lenis** drives scrolling, ticked by GSAP so pinned sections cannot drift a
  frame behind the scroll (`components/motion/SmoothScroll.jsx`).
- **SplitHeading** splits headlines into lines and rises them from behind a
  mask. It waits for `document.fonts.ready`, because measuring against the
  fallback font produces line breaks that stay wrong after the webfont swaps in.
- **Reveal / RevealGroup** is the one scroll-entrance used everywhere.
- **Showcase** (home) is the set-piece: a framed image that opens to full bleed,
  driven off a single scroll progress value on a tall spacer with a sticky
  viewport — nothing is pinned imperatively, so it survives a resize mid-scroll.
- Everything is disabled under `prefers-reduced-motion`.

## Routes

`/` · `/shop` · `/category/:id` · `/product/:id` · `/about` · `/contact` ·
`/faq` · `/cart` · `/checkout` · `/order/:orderId` · `/payment/callback` ·
`/login` · `/register` · `/profile`

`/checkout`, `/order/:orderId` and `/profile` are behind `PrivateRoute`, which
passes the attempted path to the login page so the customer lands where they
were headed.

## Backend notes

- In dev, `/api` is proxied through Vite (`vite.config.js`). The backend only
  allows CORS from a few whitelisted origins, so proxying keeps every request
  same-origin and the session cookie is set normally.
- Upload URLs come back over plain `http`. `assetUrl()` in
  `src/utils/product.js` upgrades them, otherwise an https deployment blocks
  every product photo as mixed content.
- A handful of uploads on the live backend 404 because of mojibake filenames.
  Those cards fall back to an inline placeholder rather than a broken image.

## Environment

| Variable | Default |
| --- | --- |
| `VITE_API_URL` | `https://backend.webschema.online` (production only; dev uses the proxy) |
| `VITE_PAYPAL_CLIENT_ID` | falls back to the shared sandbox client id |
