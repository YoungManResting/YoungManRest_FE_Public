import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { SiteHeader } from "@/components/layout/site-header";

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
    <AuthShell
      header={<SiteHeader minimal brandHref="/" />}
      termsHref="/terms"
      privacyHref="/privacy"
    >
      {children}
    </AuthShell>
  );
}
