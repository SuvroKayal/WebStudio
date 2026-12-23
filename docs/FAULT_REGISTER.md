# WebStudio — Fault Register

**Last updated:** 2026-12-23

Each entry uses the following fields:

| ID | Severity | File / Location | Problem | Reproduction | Impact | Fix Applied | Status |
|---|---|---|---|---|---|---|---|

---

## Active Faults

| ID | Severity | File / Location | Problem | Reproduction | Impact | Fix Applied | Status |
|---|---|---|---|---|---|---|---|
| F-001 | **Critical** | `src/components/RestaurantConceptLayouts.jsx` | 89 UTF-8 double-encoded sequences: curly quotes (`a€oe`), middle dots (`A·`), Bengali script, rupee sign -- all rendered as garbage in browser | Open `/restaurant`, click any concept, navigate to Story or Menu page | All affected strings render as mojibake in the browser | Full file rewrite with correct Unicode characters and HTML entities | **Fixed** (2026-12-23) |
| F-002 | **High** | `src/App.jsx` -- `Categories` component | 15 of 20 homepage category cards link to `#work` with no visual indication they are unimplemented. Users clicking them get an unexpected scroll instead of a category page | Load `/`, scroll to Categories grid, click any card below "Food Delivery" | Misleading UX -- implies all categories are live | Replaced anchor tags with non-interactive `<div>` elements bearing a "Soon" badge; added `.category-card--soon` CSS | **Fixed** (2026-12-23) |
| F-003 | **High** | Deployment -- no SPA rewrite | Direct URL access or page refresh on `/cafe`, `/restaurant`, `/bakery`, `/hotel`, `/food-delivery` returns 404 on any static host without fallback config | Deploy to Vercel without `vercel.json`, then navigate to `/cafe` and refresh | All category routes 404 on fresh load in production | Created `vercel.json` with SPA rewrite rule + API passthrough | **Fixed** (2026-12-23) |
| F-004 | **Informational** | `src/components/CafeWebsiteModal.jsx` | 961-line orphaned component never imported or rendered by any active code path | Grep for imports: zero results | **Vite tree-shakes it correctly -- confirmed zero bytes in production bundle.** No runtime impact. | Not removed -- requires owner decision. Documented. | **Open (no bundle impact)** |
| F-005 | **Medium** | `src/components/RestaurantConceptLayouts.jsx` | Menu prices hardcoded as `$18`, `$24`, `$12` (USD) while the entire rest of the codebase uses ₹ INR | Open `/restaurant`, click any concept, navigate to Menu page | Currency inconsistency visible to end users | Fixed as part of F-001 encoding rewrite — prices changed to ₹480, ₹640, ₹320 | **Fixed** (2026-12-23) |
| F-006 | **Medium** | Entire project | Zero automated tests — no unit tests, no component tests, no integration tests | `npm test` → no such script | Regressions in utilities, routing logic, and interactive flows are undetected until manual review | Added CI build check. Full test suite is out of scope for this engagement but documented as a roadmap item. | **Partially Addressed** |
| F-007 | **Low** | `.gitignore` | Missing exclusion patterns for `.env`, `.env.*`, `.vite/`, `.vercel/`, OS artefacts | Inspect `.gitignore` | Accidental commit of local secrets or Vercel token files possible | Updated `.gitignore` with complete exclusion list | **Fixed** (2026-12-23) |
| F-008 | **Low** | `src/components/RestaurantWebsite.jsx`, `RestaurantPreview.jsx`, `RestaurantPagePreview.jsx`, `RestaurantConceptLayouts.jsx` (pre-fix) | These four components form an earlier restaurant rendering layer. They are reachable only if something renders `<RestaurantPagePreview>` or `<RestaurantWebsite>`, which no active route currently does. | Grep for import/usage of these components | Bundle weight overhead; maintenance confusion | Not deleted — `RestaurantConceptLayouts.jsx` is used by `RestaurantPagePreview.jsx` which may be reactivated. Documented. | **Open (documented)** |
| F-009 | **Informational** | `src/styles/CafePreview.css` | File listed in directory but is 1 byte / empty. Referenced nowhere in source. | File read returns no content | Harmless but confusing | Not deleted — harmless. Documented. | **Open (monitored)** |
| F-010 | **Informational** | `src/App.css` | Entire stylesheet is minified onto effectively one line, making it unreadable for maintenance | Open file in editor | Developer experience only; no runtime impact | Out of scope for this engagement. Documented. | **Open (backlog)** |
| F-011 | **Informational** | `vite.config.js` | No `base` path, no `build.chunkSizeWarningLimit`, no `manualChunks`. Single 841 kB JS chunk. | Run `npm run build` | Performance: slow first load on slow connections | **Fixed** (2026-12-23) -- `React.lazy` + `Suspense` applied to all 5 category routes. Homepage entry chunk reduced from 822 kB to 281 kB (66% reduction). No chunk size warning in post-fix build. | **Fixed** |

---

## Closed / Not Applicable

| ID | Verdict | Reason |
|---|---|---|
| SEC-001 | Not applicable | No `dangerouslySetInnerHTML` found anywhere in source |
| SEC-002 | Not applicable | No `eval` or dynamic script execution found |
| SEC-003 | Not applicable | No hardcoded API keys, tokens, or passwords found |
| SEC-004 | Not applicable | `npm audit` returns 0 vulnerabilities |
