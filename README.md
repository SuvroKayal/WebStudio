<div align="center">

# WebStudio

**A frontend website design showcase — 50 complete, interactive business website concepts across 5 industry categories.**

[![CI](https://github.com/suryakunti-project/Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/suryakunti-project/Frontend/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0.5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Framer Motion](https://img.shields.io/badge/Framer%20Motion-11.x-0055FF?style=flat-square&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Lucide Icons](https://img.shields.io/badge/Lucide%20React-0.468-F56565?style=flat-square)](https://lucide.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

[Repository](https://github.com/suryakunti-project/Frontend) · [Report an Issue](https://github.com/suryakunti-project/Frontend/issues) · [Security Policy](SECURITY.md)

</div>

---

![WebStudio homepage — dark-themed hero with purple branding, navigation bar, 20-category grid showing 5 live categories and 15 marked Coming Soon, and Featured Designs row](docs/screenshots/homepage.png)

*WebStudio homepage: hero section, 20-category grid, and Featured Designs — captured from the running application at `http://localhost:5173`.*

---

## About the Project

WebStudio is a collection of complete frontend website designs used to demonstrate design possibilities to potential clients. Rather than showing static screenshots, it renders every concept as a realistic desktop browser mockup. Clicking any concept opens a full-width, multi-page interactive presentation viewer where visitors can browse all pages, interact with menus, carts, filters, reservation forms, and photo galleries — all powered by React state with no backend required.

The project covers five industry verticals and 50 fictional brand websites, each with a distinct visual identity, typography system, and interactive features relevant to that business type.

> All interactive flows — shopping carts, checkout, order tracking, reservations, booking forms — are frontend-only demonstrations. No real transactions, no data storage, no payment processing.

---

## Design Categories

Five categories are fully implemented:

| Category | Route | Concepts | Pages | Highlights |
|---|---|---|---|---|
| ☕ **Cafe** | `/cafe` | 10 | 85 | 10 cafe identities, coffee & beverage customizer, coworking desk booking, fullscreen photo lightbox |
| 🍽️ **Restaurant** | `/restaurant` | 10 | 100 | Live search, spice selector, custom thali & pizza builders, sushi add-on modal, reservations |
| 🥐 **Bakery** | `/bakery` | 10 | 91 | Cart & pickup ordering, custom cake enquiry, subscription offers |
| 🏨 **Hotel & Resort** | `/hotel` | 10 | 120 | Room filter, availability search, interactive destination map, 10 destinations, 40 attractions |
| 🛵 **Food Delivery** | `/food-delivery` | 10 | 100 | Cart, checkout, 5-step order tracking, pizza/burger/thali builders, demo coupon codes |

**15 additional categories** are shown on the homepage grid (Food Shop, Fashion Store, Jewellery, Electronics, Furniture, Real Estate, Interior Design, Digital Agency, Automobile, Construction, Service Company, School, Coaching, Photography, Personal Portfolio) and are marked **Coming Soon**.

| Metric | Count |
|---|---|
| Homepage category cards | 20 |
| Fully implemented showcases | 5 |
| Complete website concepts | 50 |
| Designed pages | 496 |
| Menu, product & room entries | 270+ |

---

## Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| [React](https://react.dev/) | `18.3.1` | Component architecture and UI state |
| [React DOM](https://react.dev/) | `18.3.1` | DOM rendering |
| [Vite](https://vitejs.dev/) | `^6.0.5` | Dev server and production bundler |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | `^4.3.4` | JSX transform + React Fast Refresh |
| [Framer Motion](https://www.framer.com/motion/) | `^11.11.17` | Scroll-triggered reveals, hover animations, `AnimatePresence` |
| [Lucide React](https://lucide.dev/) | `^0.468.0` | Icon set |
| CSS3 (Custom Properties) | — | Per-category themes, responsive grids, browser mockup frames |
| Google Fonts | — | 9 editorial font families (`Cormorant Garamond`, `DM Sans`, `Fraunces`, `IBM Plex Mono`, `Lora`, `Outfit`, `Playfair Display`, `Plus Jakarta Sans`, `Space Grotesk`) |
| `Intl.NumberFormat` | Web API | ₹ INR currency formatting (`en-IN`) |
| Unsplash CDN | External | All photography (public URLs, no API key required) |
| Vercel | Hosting | Static site + serverless functions |

---

## Architecture

```
Browser
│
├── React SPA (Vite build → dist/)
│   ├── / (homepage)
│   │   └── Hero · 20-category grid · Featured · About/Process · CTA · Footer
│   ├── /cafe         → CafeCategory → 10 × CafeMockupCard → CafeWebsiteViewer
│   ├── /restaurant   → RestaurantGallery → 10 × RestaurantDesignCard → RestaurantWebsiteViewer
│   ├── /bakery       → BakeryShowcase → 10 × BakeryDesignCard → BakeryWebsiteViewer
│   ├── /hotel        → HotelShowcase → 10 × HotelDesignCard → HotelWebsiteViewer
│   └── /food-delivery → FoodDeliveryShowcase → 10 × FoodDeliveryCard → FoodDeliveryViewer
│
└── Vercel Serverless Functions
    └── GET /api/health  →  api/health.js
```

**Routing** uses `window.location.pathname` matching in `App.jsx` — no React Router. All five category routes and the SPA fallback are handled by Vercel rewrites in `vercel.json`.

**Data** is static JavaScript object literals in `src/data/` — no database, no API calls, no server.

**State** is entirely local `useState` per component — no Redux, Zustand, or Context.

---

## Local Development

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (included with Node.js)

### Setup

```bash
# Clone the repository
git clone https://github.com/suryakunti-project/Frontend.git
cd Frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

Vite will print the local URL (typically `http://localhost:5173`).

### Other commands

```bash
# Production build
npm run build

# Preview the production build locally
npm run preview
```

### Testing the API locally

The health endpoint runs as a Vercel serverless function. To test it locally:

```bash
# Install the Vercel CLI globally (one-time setup)
npm install -g vercel

# Start the local Vercel dev environment
vercel dev
```

Then visit `http://localhost:3000/api/health` in your browser or with curl:

```bash
curl http://localhost:3000/api/health
```

---

## API Reference

### `GET /api/health`

Returns a JSON payload confirming that the serverless function runtime is reachable. This endpoint confirms function availability only — it does not verify CDN delivery of static assets or the availability of Unsplash or Google Fonts.

**Request**

```
GET /api/health
```

**Response — 200 OK**

```json
{
  "status": "ok",
  "service": "webstudio-api",
  "timestamp": "2026-12-23T12:00:00.000Z"
}
```

**Response — 405 Method Not Allowed** (for POST, PUT, DELETE, etc.)

```json
{
  "error": "Method not allowed"
}
```

Headers on 405: `Allow: GET`

---

## Deployment

WebStudio is configured for [Vercel](https://vercel.com/).

### From GitHub (recommended)

1. Push the repository to GitHub (already configured at `github.com/suryakunti-project/Frontend`).
2. Import the repository in the [Vercel dashboard](https://vercel.com/new).
3. Use these settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Root directory:** `/` (repository root)
4. Click **Deploy**.

Vercel will automatically use `vercel.json` for SPA route rewrites and security headers.

### Environment variables

This project requires **no environment variables**. All data is static.

### Preview deployments

Every pull request to `main` automatically creates a Vercel preview deployment. Use preview URLs to verify changes before merging to production.

### SPA routing note

`vercel.json` configures all non-API routes to serve `index.html`, enabling direct URL access and browser refresh on category routes (`/cafe`, `/restaurant`, etc.). If you deploy to a different platform, configure an equivalent fallback rule.

---

## Security

- **Dependencies:** `npm audit` returns 0 vulnerabilities. Weekly Dependabot PRs surface new advisories.
- **Secrets:** No API keys, tokens, or passwords anywhere in the codebase or Git history.
- **Frontend:** No `dangerouslySetInnerHTML`, no `eval`, no inline script injection.
- **HTTP headers:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and a scoped `Content-Security-Policy` are set via `vercel.json`.
- **API:** The health endpoint restricts methods, sets `Cache-Control: no-store`, and returns no sensitive data.

For the full security audit, see [`docs/SECURITY_AUDIT.md`](docs/SECURITY_AUDIT.md).

To report a vulnerability, see [`SECURITY.md`](SECURITY.md).

---

## CI / CD

### GitHub Actions

Every push to `main` and every pull request triggers the CI workflow (`.github/workflows/ci.yml`):

1. Check out the repository
2. Set up Node.js 20
3. `npm ci` — clean install from lockfile
4. `npm audit --audit-level=high` — fail on high or critical vulnerabilities across all dependencies
5. `npm run build` — verify the production bundle builds successfully
6. Confirm `dist/index.html` exists

### Dependabot

`.github/dependabot.yml` configures weekly pull requests for:

- **npm packages** — minor and patch updates grouped into a single PR; major updates as individual PRs
- **GitHub Actions** — pin updates for `actions/checkout` and `actions/setup-node`

Review and merge Dependabot PRs manually after checking the changelog for breaking changes.

---

## Contributors

<table>
  <tr>
    <td align="center" width="200">
      <a href="https://github.com/suryakunti-project">
        <img src="https://github.com/suryakunti-project.png" width="80" alt="Surya Kunti" /><br />
        <strong>Surya Kunti</strong>
      </a><br />
      <sub>Project Owner &amp; Frontend Developer</sub><br />
      <sub>All 50 website concepts, component architecture, interactive flows, data layer, and styling</sub>
    </td>
    <td align="center" width="200">
      <a href="https://github.com/SuvroKayal">
        <img src="https://github.com/SuvroKayal.png" width="80" alt="Suvro Kayal" /><br />
        <strong>Suvro Kayal</strong>
      </a><br />
      <sub>Backend Developer &amp; Deployment</sub><br />
      <sub>API endpoint, Vercel configuration, CI/CD pipeline, and security hardening</sub>
    </td>
  </tr>
</table>

> **Ownership notice:** The `LICENSE` file lists both contributors as copyright holders under the MIT License (2026). Both parties should confirm they agree to the ownership and licensing terms before this repository is published publicly or the license is treated as final.

---

## License

This project is licensed under the [MIT License](LICENSE).

Copyright (c) 2026 Surya Kunti

---

<div align="center">

Built with **React**, **Vite**, and **Framer Motion** · Deployed on **Vercel** · © 2026 WebStudio

</div>
