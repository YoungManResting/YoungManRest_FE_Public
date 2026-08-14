<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Stack

Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4, `output: "standalone"`.
`next.config.ts` rewrites `/api/*` and `/oauth2/*` to `API_BASE_URL` for local and direct Next-server traffic. In production, CloudFront routes those paths to the backend before they reach Next.js.

## Domains

| | Frontend | Backend |
| --- | --- | --- |
| Production | `쉬었음.com` | `api.쉬었음.com` |
| Local development | `127.0.0.1:3010` | `127.0.0.1:8080` |

The browser uses `/api/*` and `/oauth2/*` on the frontend origin so the `SESSION` cookie stays first-party. Server Components reach the API through `API_BASE_URL` and forward the request cookies (`lib/session.ts`).

## Rendering: server-first, SSR by default

- Every component is a Server Component unless it provably needs the browser. Do not add `"use client"` by default.
- Fetch data on the server inside `async` Server Components and pass plain data down as props. Never fetch initial page data in `useEffect`.
- `"use client"` belongs at the leaves. Mark the smallest interactive unit (a button, a form, an editor), not a whole page, layout, or header. Everything a client module imports joins the client bundle.
- A parent Server Component may pass Server-rendered JSX as `children`/props into a Client Component; that stays on the server. Prefer this over widening the client boundary.
- Client Components are allowed only for: state/event handlers, effects and lifecycle, browser-only APIs (`window`, `localStorage`), custom hooks, third-party client libraries (CodeMirror, Milkdown).
- Auth and per-user UI render on the server via `await cookies()`. Do not render a logged-out shell and swap it after hydration — that flash is a bug, not a tradeoff.
- Mutations go through Server Actions or route handlers, not ad-hoc client `fetch` chains, unless the action must stay client-only.
- Stream slow sections with `<Suspense>` and a `loading.tsx` instead of blocking the whole route or spinning on the client.
- `metadata` / `generateMetadata` are exported from server files only.

### Next.js 16 specifics that break older habits

- `params` and `searchParams` are Promises — `await` them.
- `cookies()`, `headers()`, and `draftMode()` are async — `await` them.
- Request-scoped APIs make a route dynamic. Read them only where needed, as deep in the tree as possible.
- Middleware is now `proxy.ts` at the project root. There is no `middleware.ts`.
- `fetch` is **not** cached by default. Opt in explicitly; do not assume memoized results across a request tree.
- Cache Components (`use cache`) are **not** enabled in this project (no `cacheComponents` flag). Follow `node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md` for caching and revalidation.
- Verify any API you are unsure about against `node_modules/next/dist/docs/` before using it.

## Directory structure

```
app/                  routes only: page.tsx, layout.tsx, loading.tsx, error.tsx, route.ts
components/<domain>/  UI grouped by domain (landing, study, layout, onboarding, mypage, auth)
components/ui/        shared primitives with no domain knowledge
lib/                  data access, API clients, pure helpers, shared types
public/               static assets
```

- No `src/`. Top-level `app/`, `components/`, `lib/` is the layout.
- `app/` files stay thin: read params, fetch data, compose components. Real markup lives in `components/`.
- Import with the `@/` alias, never deep relative chains (`../../..`).
- File and folder names are kebab-case (`site-header.tsx`, `git-sync-modal.tsx`). Components are PascalCase and exported as named exports.
- Non-shared, route-specific helpers may be colocated as `app/<route>/_components/` or `_lib/`. Promote to `components/` or `lib/` only once a second route uses them.
- Put a module in `lib/` when it has no JSX. Keep network access in `lib/api.ts`-style modules, not scattered across components.
- No barrel `index.ts` re-export files.

## No speculative engineering

- Build exactly what was asked. No extra props, options, variants, or config knobs "for later".
- No abstraction, wrapper, hook, context, or generic type introduced for a single call site. Duplicate twice before extracting.
- No new dependency when the existing stack can do the job. Justify any addition explicitly.
- No global state manager, no custom caching layer, no provider tree unless the current feature genuinely requires it.
- No defensive error handling for conditions that cannot occur, no dead branches, no commented-out code.
- Do not refactor, rename, reformat, or restructure code unrelated to the request.
- Do not add tests, README files, or docs unless asked.
- Prefer deleting code over adding code. The smallest change that fully solves the problem is the correct one.
