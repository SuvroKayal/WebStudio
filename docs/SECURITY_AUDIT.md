# WebStudio — Security Audit

**Audit Date:** 2026-12-23
**Auditor:** Kiro (automated + manual inspection)
**Scope:** Full codebase, dependencies, deployment configuration, GitHub configuration

---

## 1. Dependency Security

### npm audit result

```
npm audit
found 0 vulnerabilities
```

**Result: CLEAN.** No known CVEs across the full dependency tree at the time of this audit.

### Outdated packages

All packages within their declared semver ranges. Major version updates are available upstream (React 19, Vite 8, Framer Motion 15, Lucide 1.x, @vitejs/plugin-react 6.x) but none carry security fixes that apply to this project. Major upgrades involve breaking changes and require deliberate review.

**Recommendation:** Dependabot (now configured) will surface new minor/patch security fixes weekly. Major version upgrades should be evaluated individually.

---

## 2. Secret and Credential Scanning

### Environment files

No `.env`, `.env.local`, `.env.production`, or any variant found in the repository.

### Source code scan

Grep scan for `api_key`, `apiKey`, `secret`, `token`, `password`, `AUTH` across all `.jsx` and `.js` source files:

**Result: No credentials found.** Only matches were `author` and `role` fields in mock review data (e.g., `{ author: 'Elena V.', role: 'Coffee Critic' }`).

### Git history scan

```
git log --all --oneline
b550906 Update WebStudio categories and food delivery slider
4c43284 Initial WebStudio backup
```

Only two commits. No sensitive files appear in either commit based on the working tree content.

### `.gitignore` coverage (post-fix)

```gitignore
node_modules/
dist/
.env
.env.*
!.env.example
.vite/
.DS_Store
Thumbs.db
.vscode/
.idea/
.vercel/
```

**Status: Adequate.** The updated `.gitignore` correctly excludes environment files, build output, Vite cache, Vercel local cache, and OS/editor artefacts.

---

## 3. Frontend Security

### `dangerouslySetInnerHTML`

Grep scan across all source files: **Not found.**

### `eval` and dynamic code execution

Grep scan: **Not found.**

### Unsafe DOM manipulation (`innerHTML`, `document.write`)

Grep scan: **Not found.**

### SVG generation

`getCafeFallbackSvg` in `src/data/cafeMedia.js` constructs inline SVG data URIs from label strings. It sanitises input:

```js
const safeLabel = String(label).replace(/[<>&"]/g, '')
```

This correctly removes the characters needed for SVG injection. The SVG is set as `img.src` (a data URI), not as `innerHTML`, which prevents script execution even if sanitisation were bypassed. **Status: Safe.**

### External resource loading

All images are fetched from `images.unsplash.com` via public CDN URLs. No user-controlled URL construction. No `fetch()` calls to any first-party or third-party API. No WebSockets.

### Third-party scripts

Google Fonts are loaded via two `<link>` tags in `index.html`. No third-party JavaScript is loaded at runtime. No tracking pixels, analytics scripts, or advertising SDKs are present.

---

## 4. HTTP Security Headers

### Current state

The project ships no server-side security headers. Vite's `vite preview` does not set security headers. On Vercel, default headers apply.

### Recommended headers for Vercel deployment

The following headers are added to `vercel.json` to cover production deployment:

```json
"headers": [
  {
    "source": "/(.*)",
    "headers": [
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
      { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), payment=()" }
    ]
  }
]
```

**Content-Security-Policy** requires careful construction because the site loads:
- Fonts from `https://fonts.googleapis.com` and `https://fonts.gstatic.com`
- Images from `https://images.unsplash.com`
- Dynamic `style=` props via React (transforms, CSS custom properties)
- `data:` URIs for SVG image fallbacks
- Runtime `<style>` elements injected by Framer Motion

**Why `'unsafe-inline'` is genuinely required in `style-src`:**

Framer Motion 11 injects `<style>` elements at runtime for layout animations. This was verified directly in `node_modules/framer-motion/dist/cjs/index.js`:

```js
const style = document.createElement("style");
document.head.appendChild(style);
style.sheet.insertRule(`[data-motion-pop-id="${id}"] { ... }`);
```

Nine JSX components additionally use React `style=` props for dynamic values (zoom transforms, CSS custom property tokens, position percentages). CSP `style-src` governs both `<style>` elements and `style=` attributes. Removing `'unsafe-inline'` would break Framer Motion layout animations and all dynamic inline styling.

A `nonce`-based approach (avoiding `'unsafe-inline'`) is not viable without an SSR or Edge Function layer to inject a fresh nonce into HTML and Framer Motion at request time -- not applicable for this static-site architecture.

**Verdict:** `'unsafe-inline'` in `style-src` is a necessary policy for this application. It is a documented architectural constraint, not a misconfiguration.

**CSP in `vercel.json`:**

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' https://images.unsplash.com data:;
connect-src 'none';
frame-ancestors 'none';
```

`connect-src 'none'` is correct: no `fetch()`, `XMLHttpRequest`, or WebSocket calls exist in the source (verified by grep).

**Note:** These headers are configured in `vercel.json`. Verify after deployment using securityheaders.com or curl -I.

---

## 5. API Security (`GET /api/health`)

### Method restriction

Returns `405 Method Not Allowed` with `Allow: GET` for any non-GET request. **Implemented.**

### Response headers

- `Content-Type: application/json` — set explicitly.
- `Cache-Control: no-store` — prevents caching of timestamp responses.

### No sensitive information in response

Response body:
```json
{
  "status": "ok",
  "service": "webstudio-api",
  "timestamp": "2026-12-23T12:00:00.000Z"
}
```

No environment variables, stack traces, file paths, Node.js version, or server details are included. **Status: Safe.**

### CORS

No CORS headers are set on this endpoint. This is correct — the endpoint is consumed by monitors and the CI pipeline, not by cross-origin browser JavaScript. Adding permissive CORS would unnecessarily broaden the attack surface.

### Authentication

Not required. This is a public availability check.

---

## 6. GitHub Repository Security

### Branch protection

**Currently not configured** (requires GitHub UI). Recommended configuration for `main`:
- Require pull request before merging
- Require status checks to pass (the `build` CI job)
- Require at least 1 review approval
- Do not allow bypassing required checks

### Secret scanning

GitHub Advanced Security secret scanning should be enabled on the repository. It will alert on accidentally committed tokens, keys, or passwords.

### Dependabot

Now configured via `.github/dependabot.yml`:
- Weekly npm updates (grouped minor/patch, separate major)
- Weekly GitHub Actions updates
- PRs opened to `main` only; no auto-merge

### GitHub Actions permissions

The CI workflow uses `permissions: contents: read` — the minimum required to check out the repository. No write permissions are granted.

---

## 7. Remaining Risks and Open Items

| Item | Risk Level | Recommendation |
|---|---|---|
| `CafeWebsiteModal.jsx` orphaned in bundle | Low | Delete after owner confirms it is superseded |
| Google Fonts without SRI | Informational | Acceptable for portfolio; monitor for supply-chain incidents |
| No branch protection rules | Medium | Configure via GitHub repository settings |
| Single-chunk 841 kB JS bundle | Performance (not security) | Code-split with `React.lazy` in a future sprint |
| Major dependency updates held | Low | Review React 19, Vite 8 when project is in an active sprint |
| CSP `'unsafe-inline'` for styles | Low | Required by Framer Motion; acceptable for a read-only showcase |

---

## 8. Verification Checklist

| Check | Method | Result |
|---|---|---|
| `npm audit` | CLI | ✅ 0 vulnerabilities |
| Secret scan (env files) | Grep + file listing | ✅ None found |
| Secret scan (source code) | Grep for credential patterns | ✅ None found |
| `dangerouslySetInnerHTML` | Grep | ✅ Not present |
| `eval` | Grep | ✅ Not present |
| SVG sanitisation | Code review | ✅ Label sanitised before SVG construction |
| API method restriction | Code review | ✅ 405 on non-GET |
| API response content | Code review | ✅ No sensitive data |
| `.gitignore` coverage | File review | ✅ Updated |
| Security headers | `vercel.json` | ✅ Configured; verify post-deployment |
