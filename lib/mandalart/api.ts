import { csrfHeader, request } from "@/lib/api-client";
import type { MandalartCell, MandalartResponse } from "@/lib/mandalart/types";

export async function saveMandalart(cells: MandalartCell[]) {
  return request<MandalartResponse>("/api/mandalart", {
    method: "PUT",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ cells }),
  });
}
