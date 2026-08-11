"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useSelectedLayoutSegments } from "next/navigation";
import Script from "next/script";

export function GoogleScripts({ adsEnabled }: { adsEnabled: boolean }) {
  const segments = useSelectedLayoutSegments();

  if (segments.includes("(webview)")) {
    return null;
  }

  return (
    <>
      {adsEnabled && (
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=EXAMPLE_ID"
          crossOrigin="anonymous"
        />
      )}
      <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!} />
    </>
  );
}
