import Link from "next/link";

import { getAdminForms } from "@/lib/admin/server-api";

const PAGE_CLASS_NAME =
  "mx-auto w-full max-w-[700px] px-5 pb-24 pt-12 max-[480px]:pb-16 max-[480px]:pt-8";
const TITLE_CLASS_NAME =
  "m-0 text-[22px] font-semibold leading-8 text-[#0d0d0d]";
const HEADER_CLASS_NAME = "flex items-center justify-between gap-4";
const NEW_BUTTON_CLASS_NAME =
  "inline-flex h-9 items-center rounded-lg bg-[#0d0d0d] px-4 text-[14px] font-medium text-white";
const LIST_CLASS_NAME = "mt-8 flex flex-col gap-3";
const CARD_CLASS_NAME =
  "flex items-center justify-between gap-4 rounded-xl border border-[rgba(13,13,13,0.12)] px-5 py-4";
const CARD_TITLE_CLASS_NAME =
  "text-[15px] font-medium leading-6 text-[#0d0d0d]";
const CARD_SLUG_CLASS_NAME =
  "text-[13px] leading-5 text-[rgba(13,13,13,0.52)]";
const BADGE_CLASS_NAME =
  "shrink-0 rounded-md px-2 py-0.5 text-[12px] font-medium leading-5";
const BADGE_PUBLISHED_CLASS_NAME =
  "bg-[rgba(34,197,94,0.1)] text-green-700";
const BADGE_DRAFT_CLASS_NAME =
  "bg-[rgba(13,13,13,0.06)] text-[rgba(13,13,13,0.52)]";
const EMPTY_CLASS_NAME =
  "mt-8 text-[15px] leading-6 text-[rgba(13,13,13,0.52)]";

export default async function AdminFormsPage() {
  const forms = await getAdminForms();

  return (
    <section className={PAGE_CLASS_NAME}>
      <div className={HEADER_CLASS_NAME}>
        <h1 className={TITLE_CLASS_NAME}>폼 목록</h1>
        <Link className={NEW_BUTTON_CLASS_NAME} href="/admin/forms/new">
          새 폼
        </Link>
      </div>

      {forms.length === 0 ? (
        <p className={EMPTY_CLASS_NAME}>
          아직 만든 폼이 없습니다.
        </p>
      ) : (
        <ul className={LIST_CLASS_NAME}>
          {forms.map((form) => (
            <li key={form.formId}>
              <Link
                className={CARD_CLASS_NAME}
                href={`/admin/forms/${form.formId}/edit`}
              >
                <div>
                  <p className={CARD_TITLE_CLASS_NAME}>{form.title}</p>
                  <p className={CARD_SLUG_CLASS_NAME}>/form/{form.slug}</p>
                </div>
                <span
                  className={`${BADGE_CLASS_NAME} ${form.published ? BADGE_PUBLISHED_CLASS_NAME : BADGE_DRAFT_CLASS_NAME}`}
                >
                  {form.published ? "공개" : "비공개"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
