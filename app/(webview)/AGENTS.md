# WebView routes

Applies to `/webview/*`, rendered inside the React Native app.

- `(webview)/layout.tsx` owns the root document, `noindex`, viewport metadata, and `webview.css`. Do not repeat them in child routes.
- Never render `SiteHeader`, browser navigation, a web back button, or a sticky header.
- Native owns the safe area and its transparent 50px back-chevron overlay. Do not add `env(safe-area-inset-top)`, a 50px top offset, or a replacement header.
- Full-screen pages must use `webview-content`, have a white background, and scroll from the document top. Embedded pages size naturally and must not assume document scrolling.
- Keep links inside `/webview/*`. Reuse regular-web components only when their web layout remains unchanged.

Verify no web header or duplicate top inset is rendered, full-screen content scrolls behind the native overlay, and WebView links stay namespaced.
