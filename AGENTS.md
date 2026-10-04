<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Stack and API boundary

Next.js 16.3 App Router, React 19, TypeScript strict, Tailwind CSS v4, and `output: "standalone"`.

- Browser API calls use same-origin `/api/*` and `/oauth2/*` so the `SESSION` cookie remains first-party.
- `next.config.ts` rewrites those paths to `API_BASE_URL`; Server Components forward cookies through `lib/session.ts`.
- Production frontend: `쉬었음.com`; backend: `api.쉬었음.com`. Local: `127.0.0.1:3010` and `127.0.0.1:8080`.

## Route roots

`app/(web)/layout.tsx` and `app/(webview)/layout.tsx` are separate root layouts. Do not add `app/layout.tsx`.

- `(web)` owns normal-browser routes, public SEO metadata, `/sitemap.xml`, Google Analytics, and conditional AdSense.
- `(webview)` owns only `/webview/*`, `noindex`, viewport metadata, and `webview.css`. Never load web analytics or ads there.
- Moving between the two roots causes a full page load. Treat them as independent surfaces.
- `app/globals.css` is shared and imported by both roots. Keep only truly shared CSS there; WebView-only styles belong in `(webview)/webview.css`.
- `app/health/route.ts`, icons, and shared Pretendard assets remain at `app/` root. Hack is web-study-only under `(web)/fonts`.

## Rendering

- Server Components by default. Use client components only at interactive/browser-only leaves.
- Fetch initial data in async Server Components; do not fetch it in `useEffect`.
- Render auth and per-user UI on the server with `await cookies()`; do not swap a logged-out shell after hydration.
- Use Server Actions or route handlers for mutations unless browser-only behavior is necessary.
- Stream slow sections with `Suspense` or `loading.tsx`.
- `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()` are async in Next 16.
- `fetch` is uncached by default. Cache only deliberately; Cache Components are disabled.
- `proxy.ts` replaces `middleware.ts`.
- HTML `<title>` convention: when a route metadata title includes the brand, use exactly `<page title> - 쉬었음.com`; use a normal hyphen with one space on each side, never `|`, `—`, or duplicated whitespace. Apply the same convention to dynamic metadata and Open Graph titles.

## Project structure

- `app/` maps routes and holds route-level styles/assets. Keep pages thin; place UI in `components/<domain>/` and non-JSX code in `lib/`.
- Use `@/` imports. Name files and folders in kebab-case; export components with PascalCase names.
- Route-specific helpers may live in `_components` or `_lib`; promote them only after a second route needs them.
- No barrel exports. Keep network access in `lib` modules.

## Change discipline

- Build only the requested behavior. Do not add speculative options, abstractions, dependencies, global state, caching, or docs.
- Preserve unrelated code and formatting. Prefer deletion to unused code.
- Verify relevant changes with `npm run lint` and `npm run build`.
