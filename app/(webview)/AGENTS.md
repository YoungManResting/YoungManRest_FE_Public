# Embedded WebView Routes

## Scope

These instructions apply to every route and layout under `app/(webview)`.
These pages are served by the frontend at `/webview/*` and displayed inside the
React Native app's profile WebView stack.

## Mobile layout contract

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

Treat the top edge of a `/webview/*` document as the beginning of the mobile
content area. Do not reproduce the native header or its inset in the webpage.

## Required page behavior

- Never render `SiteHeader`, a web navigation bar, a back button, or another
  sticky top header in a WebView route.
- Do not add page-level top padding or safe-area padding. In particular, do not
  use `env(safe-area-inset-top)` or add another `50px` offset.
- Mark the outer content container with `webview-content`. The parent
  `webview-layout` rule normalizes its top padding to zero while preserving the
  component's regular-web spacing outside this route group.
- Keep the document vertically scrollable from the actual top of the WebView.
  Do not place the whole page inside a fixed-height or separately offset scroll
  container that would prevent content from scrolling behind the native header.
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
2. The first content starts immediately after the mobile-provided initial
   inset, with no duplicate blank space.
3. Scrolling moves content behind the native chevron overlay.
4. Internal links remain under `/webview/*`.
5. The corresponding regular web page, when shared, retains its existing
   layout.
