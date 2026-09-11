import type { Metadata } from "next";

import { TermsDocument } from "@/components/legal/terms-document";

export const metadata: Metadata = {
  title: "서비스 이용약관 - 쉬었음.com",
  description: "쉬었음.com 서비스 이용약관입니다.",
};

export default function TermsPage() {
  return <TermsDocument relatedHref="/privacy" supportHref="/form/support" />;
}
