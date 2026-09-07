import type { Metadata } from "next";

import { TempStoragePage } from "@/components/temp-storage/temp-storage-page";

export const metadata: Metadata = {
  title: "파일 임시 보관 무료 클라우드 - 쉬었음.com",
};

export default function TempStorageRoute() {
  return <TempStoragePage />;
}
