# Embedded WebView Routes

## Scope

These instructions apply to every route and layout under `app/(webview)`.
These pages are served by the frontend at `/webview/*` and displayed inside the
React Native app. Some open as full-screen profile stack pages, while routes
such as `/webview/study` are embedded in a native screen.

## Full-screen profile layout contract

This section applies to pages opened by the mobile profile `WebviewScreen`. It
does not describe embedded WebViews such as the study tab.

The mobile app owns the native top chrome:

- The native stack header is a transparent overlay containing only the back
  chevron.
- The native header content height is `50px`, in addition to the device's top
  safe-area inset.
- The WebView itself fills the screen behind that overlay.
- iOS applies the initial `safe area + 50px` using the WebView's native content
  inset.
- Android inserts an equivalent scrollable spacer into the document.
- That initial inset scrolls away so page content can move behind the native
  chevron overlay.

Do not reproduce the native header or its inset in a full-screen profile page.

## Required page behavior

- Never render `SiteHeader`, a web navigation bar, a back button, or another
  sticky top header in a WebView route.
- Do not add native-header or safe-area compensation in the webpage. In
  particular, do not use `env(safe-area-inset-top)` or add a `50px` offset.
- Mark the outer content container with `webview-content`. The parent
  `webview-layout` rule normalizes its top padding to zero while preserving the
  component's regular-web spacing outside this route group.
- Full-screen profile pages must remain vertically scrollable from the document
  top. Embedded routes must size naturally for their native container and must
  not assume that the WebView itself owns scrolling.
- Horizontal padding, bottom padding, and spacing between content sections are
  page design concerns and may be set normally.
- Use a white page background unless the product design explicitly requires a
  different one. Avoid transparent gaps that expose the native root view.
- Keep viewport behavior in the shared `app/(webview)/layout.tsx`; do not repeat
  viewport metadata in individual pages.

## Routing and reuse

- Keep WebView URLs under `/webview/*`.
- Links between embedded pages must stay in the WebView namespace, for example
  `/webview/terms` and `/webview/privacy`.
- Prefer reusing the regular web component. Apply `webview-content` to its
  outer content container so the route-group layout can remove only the
  WebView-specific top spacing.
- Do not change the regular browser version's header or spacing when adapting a
  shared component for WebView use.
- Preserve the project's server-first Next.js conventions. A WebView page is
  still a Server Component unless it genuinely requires browser-side behavior.

## Verification

For every new or changed WebView page, verify:

1. No web header is rendered.
2. A full-screen profile page starts after the mobile-provided initial inset,
   with no duplicate blank space.
3. Full-screen scrolling moves content behind the native chevron overlay;
   embedded routes do not add that overlay or inset.
4. Internal links remain under `/webview/*`.
5. The corresponding regular web page, when shared, retains its existing
   layout.
