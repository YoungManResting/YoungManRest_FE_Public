import { csrfHeader, request } from "@/lib/api-client";
import type { Portfolio } from "@/lib/portfolio/types";

export async function savePortfolio(input: Pick<Portfolio, "content" | "title">) {
  return request<Portfolio>("/api/portfolios/me", {
    method: "PUT",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function updatePortfolioVisibility(published: boolean) {
  return request<Portfolio>("/api/portfolios/me/visibility", {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ published }),
  });
}
