import type {
  VibeCoachAudience,
  VibeCoachProblemListResponse,
  VibeCoachProblemResponse,
} from "@/lib/vibe-coach/types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

async function get<T>(path: string): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
  } catch (error) {
    throw new Error("Vibe Coach API에 연결할 수 없습니다.", { cause: error });
  }
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Vibe Coach API failed with ${response.status}`);
  return (await response.json()) as T;
}

export function getVibeCoachAudiences() {
  return get<VibeCoachAudience[]>("/api/vibe-coach/audiences");
}

export function getVibeCoachProblems(audienceSlug: string) {
  return get<VibeCoachProblemListResponse>(
    `/api/vibe-coach/audiences/${encodeURIComponent(audienceSlug)}/problems`,
  );
}

export function getVibeCoachProblem(audienceSlug: string, problemId: number) {
  return get<VibeCoachProblemResponse>(
    `/api/vibe-coach/audiences/${encodeURIComponent(audienceSlug)}/problems/${problemId}`,
  );
}
