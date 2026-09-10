import Link from "next/link";
import type { Metadata } from "next";

import { AdminContent } from "@/components/admin/admin-content";
import { getAdminForms } from "@/lib/admin/server-api";

export const metadata: Metadata = {
  title: "폼 - 관리자 페이지 - 쉬었음.com",
};

export default async function AdminFormsPage() {
  const forms = await getAdminForms();

  return (
    <AdminContent>
      <div className="flex items-center justify-between gap-4">
        <h1 className="m-0 text-[22px] font-semibold leading-8 text-[#0d0d0d]">폼 목록</h1>
        <Link className="inline-flex h-9 items-center rounded-lg bg-[#0d0d0d] px-4 text-[14px] font-medium text-white" href="/admin/forms/new">
          새 폼
        </Link>
      </div>

      {forms.length === 0 ? (
        <p className="mt-8 text-[15px] leading-6 text-[rgba(13,13,13,0.52)]">
          아직 만든 폼이 없습니다.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {forms.map((form) => (
            <li key={form.formId}>
              <Link
                className="flex items-center justify-between gap-4 rounded-xl border border-[rgba(13,13,13,0.12)] px-5 py-4"
                href={`/admin/forms/${form.formId}/edit`}
              >
                <div>
                  <p className="text-[15px] font-medium leading-6 text-[#0d0d0d]">{form.title}</p>
                  <p className="text-[13px] leading-5 text-[rgba(13,13,13,0.52)]">/form/{form.slug}</p>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[12px] font-medium leading-5 ${form.published ? "bg-[rgba(34,197,94,0.1)] text-green-700" : "bg-[rgba(13,13,13,0.06)] text-[rgba(13,13,13,0.52)]"}`}
                >
                  {form.published ? "공개" : "비공개"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminContent>
  );
}
