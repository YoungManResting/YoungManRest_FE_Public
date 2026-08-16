import type { Metadata, Viewport } from "next";
import "../globals.css";
import "./webview.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function WebviewLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-desk">
        <div className="webview-layout flex min-h-full flex-1 flex-col bg-white">
          {children}
        </div>
      </body>
    </html>
  );
}
