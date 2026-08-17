import type { FormDefinition } from "./types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

/**
 * 서버 컴포넌트에서 폼 정의를 가져온다.
 * 공개 엔드포인트이므로 쿠키 전달 불필요.
 */
export async function getFormDefinition(
  slug: string,
): Promise<FormDefinition | null> {
  const response = await fetch(`${API_BASE_URL}/api/forms/${slug}`, {
    cache: "no-store",
  });

  if (!response.ok) return null;
  return response.json() as Promise<FormDefinition>;
}
