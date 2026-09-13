import { cookies } from "next/headers";

import type { CurrentUser } from "@/lib/auth/api";
import type { MandalartResponse } from "@/lib/mandalart/types";
import type { TodoGoalListResponse, TodoListResponse, TodoPageResponse } from "@/lib/todo-list/types";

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
      cache: "no-store",
    });
    if (!response.ok) return { todos: [] };
    return (await response.json()) as TodoListResponse;
  } catch {
    return { todos: [] };
  }
}

export async function getSessionTodoHistory(page: number): Promise<TodoPageResponse> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${API_BASE_URL}/api/todos/history?page=${page}&size=10`, {
      headers: cookie ? { cookie } : undefined,
      cache: "no-store",
    });
    if (!response.ok) return { todos: [], page, totalPages: 0, totalElements: 0 };
    return (await response.json()) as TodoPageResponse;
  } catch {
    return { todos: [], page, totalPages: 0, totalElements: 0 };
  }
}

export async function getSessionTodoGoals(): Promise<TodoGoalListResponse> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${API_BASE_URL}/api/todo-goals`, {
      headers: cookie ? { cookie } : undefined,
      cache: "no-store",
    });
    if (!response.ok) return { goals: [] };
    return (await response.json()) as TodoGoalListResponse;
  } catch {
    return { goals: [] };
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
