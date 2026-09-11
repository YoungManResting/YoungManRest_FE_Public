import "server-only";
import { cookies } from "next/headers";
import type { WhatIsTopic } from "@/lib/what-is/types";

export async function getAdminWhatIsTopics(): Promise<WhatIsTopic[]> {
  const cookie = (await cookies()).toString();
  const response = await fetch(`${process.env.API_BASE_URL ?? "http://127.0.0.1:8080"}/api/admin/what-is/articles`, {
    headers: { cookie }, cache: "no-store",
  });
  if (!response.ok) throw new Error("토픽 목록을 불러오지 못했습니다.");
  return response.json();
}
