import { cookies } from "next/headers";

import type {
  AdminForm,
  AdminFormSubmission,
  AdminDatabaseSchema,
  AdminUser,
  AdminUserSummary,
} from "@/lib/admin/types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

type AdminUserListResponse = {
  users: AdminUser[];
};

export class AdminApiError extends Error {
  constructor(public readonly status: number) {
    super(
      status === 401
        ? "로그인이 필요합니다."
        : status === 403
          ? "관리자 권한이 필요합니다."
          : "관리자 정보를 불러오지 못했습니다.",
    );
    this.name = "AdminApiError";
  }
}

async function get<T>(path: string): Promise<T> {
  const cookie = (await cookies()).toString();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: cookie ? { cookie } : undefined,
    cache: "no-store",
  });

  if (!response.ok) throw new AdminApiError(response.status);
  return response.json() as Promise<T>;
}

export async function getAdminUserSummary(): Promise<AdminUserSummary> {
  return get<AdminUserSummary>("/api/admin/users/summary");
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const { users } = await get<AdminUserListResponse>("/api/admin/users");
  return users;
}

export async function getAdminDatabaseSchema(): Promise<AdminDatabaseSchema> {
  return get<AdminDatabaseSchema>("/api/admin/database-schema");
}

// ── Forms ──

type FormListResponse = {
  forms: AdminForm[];
};

type FormSubmissionListResponse = {
  submissions: AdminFormSubmission[];
};

export async function getAdminForms(): Promise<AdminForm[]> {
  const { forms } = await get<FormListResponse>("/api/admin/forms");
  return forms;
}

export async function getAdminForm(formId: number): Promise<AdminForm> {
  return get<AdminForm>(`/api/admin/forms/${formId}`);
}

export async function getAdminFormSubmissions(
  formId: number,
): Promise<AdminFormSubmission[]> {
  const { submissions } = await get<FormSubmissionListResponse>(
    `/api/admin/forms/${formId}/submissions`,
  );
  return submissions;
}
