import { csrfHeader, request } from "@/lib/api-client";
import type { WhatIsTopic } from "@/lib/what-is/types";

export function getWhatIsTopics() {
  return request<WhatIsTopic[]>("/api/admin/what-is/articles");
}
export async function createWhatIsTopic(topic: string) {
  return request<WhatIsTopic>("/api/admin/what-is/articles", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });
}
export async function generateWhatIsArticle(id: number) {
  return request<WhatIsTopic>(`/api/admin/what-is/articles/${id}/generate`, {
    method: "POST", headers: await csrfHeader(),
  });
}

export async function deleteWhatIsArticle(id: number) {
  await request<void>(`/api/admin/what-is/articles/${id}`, {
    method: "DELETE", headers: await csrfHeader(),
  });
}
