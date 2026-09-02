"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

import { AdminContent } from "@/components/admin/admin-content";
import { csrfHeader, request } from "@/lib/api-client";
import type { AdminForm } from "@/lib/admin/types";

type FieldDraft = {
  id: number;
  title: string;
  description: string;
  placeholder: string;
  required: boolean;
};

type FormBuilderProps = {
  initial?: AdminForm;
};

function createDraft(id: number): FieldDraft {
  return { id, title: "", description: "", placeholder: "", required: false };
}

function fromInitial(initial: AdminForm): {
  slug: string;
  title: string;
  subtitle: string;
  published: boolean;
  drafts: FieldDraft[];
  nextId: number;
} {
  const drafts = initial.fields.map((field, index) => ({
    id: index,
    title: field.title,
    description: field.description,
    placeholder: field.placeholder,
    required: field.required,
  }));
  return {
    slug: initial.slug,
    title: initial.title,
    subtitle: initial.subtitle,
    published: initial.published,
    drafts: drafts.length > 0 ? drafts : [createDraft(0)],
    nextId: drafts.length > 0 ? drafts.length : 1,
  };
}

export function FormBuilder({ initial }: FormBuilderProps) {
  const formId = useId();
  const router = useRouter();
  const init = initial ? fromInitial(initial) : null;

  const [slug, setSlug] = useState(init?.slug ?? "");
  const [title, setTitle] = useState(init?.title ?? "");
  const [subtitle, setSubtitle] = useState(init?.subtitle ?? "");
  const [published, setPublished] = useState(init?.published ?? false);
  const [drafts, setDrafts] = useState<FieldDraft[]>(
    init?.drafts ?? [createDraft(0)],
  );
  const [nextId, setNextId] = useState(init?.nextId ?? 1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canSave = slug.trim().length > 0 && title.trim().length > 0;

  const updateDraft = (id: number, patch: Partial<FieldDraft>) => {
    setDrafts((previous) =>
      previous.map((draft) =>
        draft.id === id ? { ...draft, ...patch } : draft,
      ),
    );
  };

  const addDraft = () => {
    setDrafts((previous) => [...previous, createDraft(nextId)]);
    setNextId((previous) => previous + 1);
  };

  const removeDraft = (id: number) => {
    setDrafts((previous) => previous.filter((draft) => draft.id !== id));
  };

  const save = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    setError("");

    const body = {
      slug: slug.trim(),
      title: title.trim(),
      subtitle: subtitle.trim(),
      published,
      fields: drafts.map((draft) => ({
        title: draft.title.trim(),
        description: draft.description.trim(),
        placeholder: draft.placeholder.trim(),
        required: draft.required,
      })),
    };

    try {
      const csrf = await csrfHeader();
      if (initial) {
        await request<AdminForm>(`/api/admin/forms/${initial.formId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...csrf },
          body: JSON.stringify(body),
        });
      } else {
        await request<AdminForm>("/api/admin/forms", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...csrf },
          body: JSON.stringify(body),
        });
      }
      router.push("/admin/forms");
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminContent>
      <header>
        <h1 className="m-0 text-[34px] font-semibold leading-[1.22] tracking-[-0.015em] text-[#0d0d0d] max-[480px]:text-[27px]">
          {initial ? "폼 수정" : "폼 제작"}
        </h1>
      </header>

      <form
        className="mt-11 flex flex-col gap-7"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="flex flex-col">
          <label className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]" htmlFor={`${formId}-slug`}>
            주소
          </label>
          <input
            className="mt-2.5 h-12 w-full rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-0 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
            id={`${formId}-slug`}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="test"
            type="text"
            value={slug}
          />
          <p className="mt-1.5 text-[13px] leading-[1.55] text-[rgba(13,13,13,0.52)]">
            /form/{slug.trim() || "주소"} 로 열립니다.
          </p>
        </div>

        <div className="flex flex-col">
          <label className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]" htmlFor={`${formId}-title`}>
            제목
          </label>
          <input
            className="mt-2.5 h-12 w-full rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-0 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
            id={`${formId}-title`}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="폼 상단에 크게 노출되는 문구"
            type="text"
            value={title}
          />
        </div>

        <div className="flex flex-col">
          <label
            className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]"
            htmlFor={`${formId}-subtitle`}
          >
            부제목
          </label>
          <textarea
            className="mt-2.5 min-h-[132px] w-full resize-y rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-3 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
            id={`${formId}-subtitle`}
            onChange={(event) => setSubtitle(event.target.value)}
            placeholder="제목 아래에 들어가는 안내 문구"
            rows={5}
            value={subtitle}
          />
        </div>

        {drafts.map((draft, index) => {
          const controlId = `${formId}-field-${draft.id}`;

          return (
            <div className="flex flex-col gap-5 border-t border-[rgba(13,13,13,0.1)] pt-7" key={draft.id}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-bold leading-5 text-[rgba(13,13,13,0.45)]">
                  텍스트 입력 필드 {index + 1}
                </span>
                <button
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[13px] font-semibold leading-5 text-[rgba(13,13,13,0.52)] transition-colors hover:text-red-600 disabled:cursor-not-allowed disabled:text-[rgba(13,13,13,0.28)] disabled:hover:text-[rgba(13,13,13,0.28)]"
                  disabled={drafts.length === 1}
                  onClick={() => removeDraft(draft.id)}
                  type="button"
                >
                  <X aria-hidden="true" className="size-4" />
                  제거
                </button>
              </div>

              <div className="flex flex-col">
                <label
                  className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]"
                  htmlFor={`${controlId}-title`}
                >
                  타이틀
                </label>
                <input
                  className="mt-2.5 h-12 w-full rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-0 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
                  id={`${controlId}-title`}
                  onChange={(event) =>
                    updateDraft(draft.id, { title: event.target.value })
                  }
                  placeholder="이름"
                  type="text"
                  value={draft.title}
                />
              </div>

              <div className="grid grid-cols-2 gap-5 max-[560px]:grid-cols-1">
                <div className="flex flex-col">
                  <label
                    className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]"
                    htmlFor={`${controlId}-placeholder`}
                  >
                    플레이스홀더
                  </label>
                  <input
                    className="mt-2.5 h-12 w-full rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-0 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
                    id={`${controlId}-placeholder`}
                    onChange={(event) =>
                      updateDraft(draft.id, { placeholder: event.target.value })
                    }
                    placeholder="홍길동"
                    type="text"
                    value={draft.placeholder}
                  />
                </div>
                <div className="flex flex-col">
                  <label
                    className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]"
                    htmlFor={`${controlId}-description`}
                  >
                    보조 설명
                  </label>
                  <input
                    className="mt-2.5 h-12 w-full rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-0 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
                    id={`${controlId}-description`}
                    onChange={(event) =>
                      updateDraft(draft.id, { description: event.target.value })
                    }
                    placeholder="타이틀 아래에 작게 붙는 설명"
                    type="text"
                    value={draft.description}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] font-medium leading-5 text-[#0d0d0d]">
                  <input
                    checked={draft.required}
                    className="size-[17px] cursor-pointer accent-[#0d0d0d]"
                    onChange={(event) =>
                      updateDraft(draft.id, { required: event.target.checked })
                    }
                    type="checkbox"
                  />
                  필수 입력
                </label>
              </div>
            </div>
          );
        })}

        <button
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 self-start rounded-full border border-[rgba(13,13,13,0.18)] bg-white px-6 text-[14px] font-semibold leading-5 text-[#0d0d0d] transition-colors duration-150 hover:bg-[rgba(13,13,13,0.04)]"
          onClick={addDraft}
          type="button"
        >
          <Plus aria-hidden="true" className="size-[18px]" />
          텍스트 입력 필드 추가
        </button>

        <div className="border-t border-[rgba(13,13,13,0.1)] pt-7">
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] font-medium leading-5 text-[#0d0d0d]">
              <input
                checked={published}
                className="size-[17px] cursor-pointer accent-[#0d0d0d]"
                onChange={(event) => setPublished(event.target.checked)}
                type="checkbox"
              />
              공개
            </label>
          </div>

          {error && (
            <p className="text-[13px] leading-5 text-red-500" role="alert">
              {error}
            </p>
          )}

          <button
            aria-disabled={!canSave}
            className={`inline-flex h-12 min-w-[132px] cursor-pointer items-center justify-center self-start rounded-full border-0 px-8 text-[15px] font-semibold leading-6 text-white transition-colors duration-200 ease-out ${canSave ? "bg-[#0d0d0d] hover:bg-[#3c3c3c]" : "bg-[rgba(13,13,13,0.28)]"}`}
            disabled={!canSave || saving}
            type="submit"
          >
            {saving ? "저장 중" : "저장"}
          </button>
        </div>
      </form>
    </AdminContent>
  );
}
