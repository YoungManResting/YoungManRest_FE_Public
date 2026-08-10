import type { Metadata } from "next";

import { LoginContent } from "@/components/auth/login-content";

export const metadata: Metadata = {
  title: "로그인 — 쉬었음.com",
  description: "GitHub 계정으로 쉬었음.com에 로그인하세요.",
};

export default function WebviewLoginPage() {
  return <LoginContent />;
}
