import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";

import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <AuthShell>{children}</AuthShell>
      <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!} />
    </>
  );
}
