import type { Metadata } from "next";

import { PrivacyDocument } from "@/components/legal/privacy-document";

export const metadata: Metadata = {
  title: "개인정보처리방침 | 쉬었음.com",
  description: "쉬었음.com 개인정보처리방침입니다.",
};

export default function PrivacyPage() {
  return <PrivacyDocument relatedHref="/terms" supportHref="/form/support" />;
}
