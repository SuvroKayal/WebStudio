# WebStudio — Project Audit

**Audit Date:** 2026-12-23
**Auditor:** Kiro (automated + manual inspection)
**Branch:** `main`
**Commit at audit:** `b550906`

---

## Existing Architecture

WebStudio is a pure-frontend React 18 + Vite 6 single-page application with no backend server, database, or authentication layer. All 50 business website concepts are stored as static JavaScript objects in `src/data/`. The only runtime data fetched externally is Unsplash CDN photography.

**Routing** is implemented with manual `window.location.pathname` string matching inside `App.jsx`. Five category routes are active (`/cafe`, `/restaurant`, `/bakery`, `/hotel`, `/food-delivery`). There is no React Router or any browser History API management.

**State** is entirely local `useState` per component. No shared context, no Zustand, no Redux.

**Animations** use Framer Motion (`motion.div`, `AnimatePresence`, `whileInView`).

**Icons** use Lucide React.

**Currency** is formatted via `Intl.NumberFormat('en-IN', { currency: 'INR' })` in `src/utils/currency.js`.

**Images** are Unsplash public CDN URLs with SVG fallback on error.

---

## Existing Features

| Category | Route | Concepts | Pages | Interactive Features |
|---|---|---|---|---|
| Cafe | `/cafe` | 10 | 85 | Beverage customizer, cart, table reservation, cake enquiry, workspace booking, lightbox |
| Restaurant | `/restaurant` | 10 | 100 | Live search, spice selector, thali builder, pizza builder, sushi modal, reservation |
| Bakery | `/bakery` | 10 | 91 | Cart + pickup ordering, cake enquiry, subscriptions |
| Hotel & Resort | `/hotel` | 10 | 120 | Room filter, availability search, destination map, booking enquiry |
| Food Delivery | `/food-delivery` | 10 | 100 | Cart, checkout, 5-step order tracking, pizza/burger/thali builders, coupon codes |

**Shared infrastructure:** `CafeLightbox` (reused by cafe, restaurant, bakery, hotel), `FoodDeliverySlideshow`, `DestinationMap`, `FoodCardImageSlider`, `formatINR`, `getCafePhotoUrl`, `handleCafeImageError`.

---

## Build Status (Baseline)

```
> vite build

✓ 1979 modules transformed
dist/index.html                   1.31 kB │ gzip:  0.61 kB
dist/assets/index-C3ARc7cn.css  224.48 kB │ gzip: 38.43 kB
dist/assets/index-30-wOVfJ.js   841.53 kB │ gzip: 256.60 kB
✓ built in 5.68s
```

**Status: PASSES.** One warning: single JS chunk exceeds 500 kB (all five category showcases bundled together — no code splitting).

---

## Dependency Status (Baseline)

```
npm audit: 0 vulnerabilities found
```

All dependencies are semver-compatible with their declared ranges. Major updates available upstream but not applied — the project is pinned to React 18, Vite 6, and Framer Motion 11, all of which are stable and without known CVEs.

| Package | Current | Latest (upstream) | Notes |
|---|---|---|---|
| react / react-dom | 18.3.1 | 19.3.1 | Major — deliberate hold |
| vite | 6.4.6 | 8.4.5 | Major — deliberate hold |
| framer-motion | 11.18.2 | 15.0.3 | Major — deliberate hold |
| lucide-react | 0.468.0 | 1.96.0 | Major — deliberate hold |
| @vitejs/plugin-react | 4.7.0 | 6.4.0 | Major — deliberate hold |

---

## Deployment Configuration (Baseline)

- **No `vercel.json`** — SPA routes would 404 on direct access or refresh on Vercel without a rewrite rule.
- **No `_redirects`** — same issue for Netlify.
- **No static hosting fallback** of any kind.
- **No environment variables** — none required; the app is fully static.

---

## Security Findings (Baseline)

| Finding | Severity | Detail |
|---|---|---|
| `npm audit` clean | — | 0 vulnerabilities |
| No hardcoded secrets | — | Grep scan confirmed no API keys, tokens, passwords |
| No `dangerouslySetInnerHTML` | — | Grep scan confirmed clean |
| No `eval` | — | Grep scan confirmed clean |
| SVG fallback label sanitised | — | `replace(/[<>&"]/g, '')` in `getCafeFallbackSvg` |
| No `console.log` in production | — | Grep scan confirmed clean |
| `.gitignore` incomplete | Low | Missing `.env`, `.env.*`, `.vite/`, `.vercel/` patterns |
| Google Fonts loaded without SRI | Informational | Low risk for a portfolio; no integrity hashes |

---

## Known Frontend Defects (Baseline)

| ID | File | Problem |
|---|---|---|
| F-001 | `RestaurantConceptLayouts.jsx` | 89 instances of UTF-8 double-encoded characters (curly quotes shown as `a€œ`, middle dots as `A·`, Bengali script garbled, rupee sign shown as `?299`) |
| F-002 | `App.jsx` | 15 of 20 category cards link to `#work` with no visual indication they are unimplemented |
| F-003 | Deployment | No SPA fallback rewrite — direct URL and refresh fail on category routes without server config |
| F-004 | `CafeWebsiteModal.jsx` | 961-line orphaned component never imported/rendered; Vite correctly tree-shakes it (zero bundle impact confirmed) |
| F-005 | `RestaurantConceptLayouts.jsx` | Hardcoded USD prices (`$18`, `$24`, `$12`) — rest of codebase uses INR |
| F-006 | No test suite | Zero tests for any component, utility, or data |

---

## Missing Infrastructure (Baseline)

- No `vercel.json`
- No CI workflow
- No Dependabot configuration
- No `SECURITY.md`
- No `LICENSE`
- No `docs/` directory
- No `api/` directory

---

## Technical Risks

| Risk | Likelihood | Impact |
|---|---|---|
| Single 841 kB JS bundle — slow first load on mobile | High | Medium |
| All 9 Google Fonts loaded on every page | High | Low–Medium |
| Routing breaks on static host without rewrite rule | Certain (without fix) | High |
| `CafeWebsiteModal.jsx` orphan adds to bundle | Confirmed | Low |
| Major dependency versions available but held | Low | Low |

---

## Post-Implementation Changes

After the baseline audit, the following were implemented:

1. `RestaurantConceptLayouts.jsx` — full encoding fix applied (F-001, F-005)
2. `App.jsx` — 15 unimplemented category cards now render as non-interactive `<div>` elements with a "Soon" badge instead of misleading links (F-002)
3. `App.css` — `.category-card--soon` and `.soon-badge` styles added
4. `.gitignore` — added `.env`, `.env.*`, `.vite/`, `.vercel/`, OS and editor artefacts
5. `vercel.json` — SPA fallback rewrite + API route passthrough (F-003)
6. `api/health.js` — `GET /api/health` Vercel serverless function
7. `.github/workflows/ci.yml` — Node 20 CI: install, audit, build
8. `.github/dependabot.yml` — weekly npm + Actions updates
9. `docs/PROJECT_AUDIT.md` — this document
10. `docs/FAULT_REGISTER.md` — fault tracking
11. `docs/SECURITY_AUDIT.md` — security review
12. `SECURITY.md` — vulnerability reporting policy
13. `README.md` — full overhaul
