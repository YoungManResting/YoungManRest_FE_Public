import Script from "next/script";

import { getSessionUser } from "@/lib/session";

export async function UserAdScript() {
  const user = await getSessionUser();

  if (user?.authenticated && user.adsEnabled === false) return null;

  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=EXAMPLE_ID"
      crossOrigin="anonymous"
    />
  );
}
