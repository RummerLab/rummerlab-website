# Security Headers

HTTP security headers for rummerlab.com are set in two places. Values should stay aligned so a Cloudflare or host change does not silently drop protection.

## Responsibility split

| Header | Cloudflare (edge) | Next.js ([next.config.ts](../next.config.ts) via [lib/security-headers.ts](../lib/security-headers.ts)) |
|--------|-------------------|-----------------------------------------------------------------------------------------------------------|
| `Strict-Transport-Security` | `max-age=63072000` | `max-age=63072000; includeSubDomains; preload` |
| `X-Frame-Options` | `SAMEORIGIN` | `SAMEORIGIN` |
| `X-Content-Type-Options` | `nosniff` | `nosniff` (also on `/images/*` cache rule) |
| `Referrer-Policy` | `same-origin` | `same-origin` |
| `Permissions-Policy` | — | `camera=(), microphone=(), geolocation=()` |
| `Content-Security-Policy` | — | Enforcing policy (see below) |
| `X-XSS-Protection` | `1; mode=block` (legacy) | Not set (deprecated; CSP is preferred) |

Cloudflare also adds `expect-ct` and NEL/reporting headers. Those are edge-only and not duplicated in the app.

## Why both Cloudflare and Next.js?

Production currently receives core headers from **Cloudflare** (`Server: cloudflare`). The Next.js config **codifies the same policy in git** so headers survive infra changes and are reviewable in pull requests. Duplicate headers with identical values are harmless.

If Cloudflare Transform Rules or Security Headers are updated, update [lib/security-headers.ts](../lib/security-headers.ts) to match.

## Content-Security-Policy

The enforcing CSP covers:

- **Analytics:** Google Analytics (`@next/third-parties`), Vercel Analytics, Speed Insights
- **Embeds:** Google Maps (contact page), OpenStreetMap umap (Physioshark page)
- **Maps (MapLibre):** `maps.wanderstories.space` + Carto basemap CDN in `connect-src` / `img-src` / `font-src`; `worker-src 'self' blob:` for MapLibre workers
- **Images:** All hostnames in `next.config.ts` `images.remotePatterns`, derived from the shared `REMOTE_IMAGE_HOSTNAMES` list in [lib/image-hosts.ts](../lib/image-hosts.ts). Includes `scholar.google.com` for default Scholar avatars (`/citations/images/avatar_scholar_256.png`) when googleusercontent photo URLs redirect.
- **Styles/scripts:** `'unsafe-inline'` for Next.js hydration and Tailwind (nonce-based CSP is a future improvement)
- **Development only:** `'unsafe-eval'` is added to `script-src` when `NODE_ENV !== 'production'` so React DevTools work; it is never allowed in production

The scholar embed widget (`/embed/scholar.js`) is loaded on **external** collaborator sites; their CSP applies there, not ours.

### Google Analytics

`connect-src` follows Google's list for Analytics "without any Ads features" in [Use Tag Manager with a Content Security Policy](https://developers.google.com/tag-platform/security/guides/csp): `https://www.googletagmanager.com`, `https://*.google-analytics.com` and `https://*.google.com`. The last one covers `www.google.com` and `analytics.google.com`, which receive some page views.

The advertising hosts in Google's other list (`*.g.doubleclick.net`, `pagead2.googlesyndication.com` and the country domains such as `google.com.au`) are deliberately not allowed. [components/SiteAnalytics.tsx](../components/SiteAnalytics.tsx) sets `allow_google_signals` to `false`, which [turns off Google's advertising features](https://developers.google.com/tag-platform/security/guides/privacy), so the page does not ask for `stats.g.doubleclick.net`. Page views are still counted. Google's same list without Ads features has no `img-src` entry for `google.com`; its `img-src` entries are not added here.

### Cloudflare Web Analytics

Not used on rummerlab.com: the domain is not set up under Web Analytics in Cloudflare (checked December 2026), so no script is injected. This policy would refuse it. To start using it, allow `https://static.cloudflareinsights.com` in `script-src` and `https://cloudflareinsights.com` in `connect-src`.

### CSP rollout

1. Policy was drafted against known third parties in the codebase.
2. Enforcing `Content-Security-Policy` is active by default in [lib/security-headers.ts](../lib/security-headers.ts).
3. To test without blocking, set `CSP_REPORT_ONLY=1` at build time to emit `Content-Security-Policy-Report-Only` instead.
4. If violations appear after deploy, temporarily switch to report-only, fix violations, then re-enable enforcement.

## Verification

After changing headers:

```bash
curl.exe -sI https://rummerlab.com
```

Check [securityheaders.com](https://securityheaders.com/?q=rummerlab.com) and smoke-test homepage, a podcast article, contact (Maps), Physioshark (map iframe), and `/api/scholar/ynWS968AAAAJ`.

## CORS (not a security-header audit item)

[proxy.ts](../proxy.ts) sets `Access-Control-Allow-Origin: *` on public read-only `/api/*` endpoints so collaborator sites can use the scholar embed API and sister sites can read publications. This is intentional product behavior. Write endpoints such as `/api/contact` are restricted to the first-party origin allowlist (`ALLOWED_ORIGINS`).
