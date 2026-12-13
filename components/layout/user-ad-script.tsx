import Script from "next/script";

import { getSessionUser } from "@/lib/session";

export async function UserAdScript() {
  const client = process.env.ADSENSE_CLIENT_ID;
  if (!client) return null;

  const user = await getSessionUser();

  if (user?.authenticated && user.adsEnabled === false) return null;

  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`}
      crossOrigin="anonymous"
    />
  );
}
