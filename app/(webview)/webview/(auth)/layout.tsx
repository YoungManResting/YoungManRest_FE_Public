import { AuthShell } from "@/components/auth/auth-shell";

export default function WebviewAuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthShell
      header={null}
      termsHref="/webview/terms"
      privacyHref="/webview/privacy"
    >
      {children}
    </AuthShell>
  );
}
