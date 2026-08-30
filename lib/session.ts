import { cookies } from "next/headers";

import type { CurrentUser } from "@/lib/auth/api";
import type { MandalartResponse } from "@/lib/mandalart/types";
import type { Portfolio } from "@/lib/portfolio/types";
import type { TodoListResponse } from "@/lib/todo-list/types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

/** 서버 컴포넌트에서 요청 쿠키를 백엔드로 전달해 현재 로그인 사용자를 읽는다. */
export async function getSessionUser(): Promise<CurrentUser | null> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${API_BASE_URL}/api/users/me`, {
      headers: cookie ? { cookie } : undefined,
    });

    if (!response.ok) return null;

    return (await response.json()) as CurrentUser;
  } catch {
    return null;
  }
}

export async function getSessionTodos(date?: string): Promise<TodoListResponse> {
  const cookie = (await cookies()).toString();
  const query = date ? `?date=${encodeURIComponent(date)}` : "";

  try {
    const response = await fetch(`${API_BASE_URL}/api/todos${query}`, {
      headers: cookie ? { cookie } : undefined,
    });
    if (!response.ok) return { todos: [] };
    return (await response.json()) as TodoListResponse;
  } catch {
    return { todos: [] };
  }
}

export async function getSessionMandalart(): Promise<MandalartResponse> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${API_BASE_URL}/api/mandalart`, {
      headers: cookie ? { cookie } : undefined,
    });
    if (!response.ok) return { cells: [] };
    return (await response.json()) as MandalartResponse;
  } catch {
    return { cells: [] };
  }
}

export async function getSessionPortfolio(): Promise<Portfolio | null> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${API_BASE_URL}/api/portfolios/me`, {
      headers: cookie ? { cookie } : undefined,
    });
    if (!response.ok) return null;
    return (await response.json()) as Portfolio;
  } catch {
    return null;
  }
}

export async function getPublicPortfolio(userId: number): Promise<Portfolio | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/public/portfolios/${userId}`);
    if (!response.ok) return null;
    return (await response.json()) as Portfolio;
  } catch {
    return null;
  }
}
