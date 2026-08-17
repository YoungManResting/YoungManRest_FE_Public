"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

import { csrfHeader, request } from "@/lib/api-client";
import type { AdminForm } from "@/lib/admin/types";
import {
  CHECKBOX_CLASS_NAME,
  CHECKBOX_LABEL_CLASS_NAME,
  FIELD_CLASS_NAME,
  FIELD_DESCRIPTION_CLASS_NAME,
  FIELD_IDLE_CLASS_NAME,
  FIELD_INPUT_CLASS_NAME,
  FIELD_LABEL_CLASS_NAME,
  FIELD_PAIR_CLASS_NAME,
  FIELD_TEXTAREA_CLASS_NAME,
  FORM_BODY_CLASS_NAME,
  FORM_DIVIDER_CLASS_NAME,
  FORM_SECTION_LABEL_CLASS_NAME,
  FORM_TITLE_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
  PRIMARY_BUTTON_IDLE_CLASS_NAME,
  PRIMARY_BUTTON_READY_CLASS_NAME,
  SECONDARY_BUTTON_CLASS_NAME,
  TEXT_BUTTON_CLASS_NAME,
} from "@/lib/form/field-styles";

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

const LAYOUT_CLASS_NAME =
  "mx-auto w-full max-w-[700px] px-5 pb-24 pt-12 max-[480px]:pb-16 max-[480px]:pt-8";
const INPUT_CLASS_NAME = `${FIELD_INPUT_CLASS_NAME} ${FIELD_IDLE_CLASS_NAME}`;
const TEXTAREA_CLASS_NAME = `${FIELD_TEXTAREA_CLASS_NAME} ${FIELD_IDLE_CLASS_NAME}`;
const FIELD_GROUP_CLASS_NAME = `flex flex-col gap-5 pt-7 ${FORM_DIVIDER_CLASS_NAME}`;
const FIELD_GROUP_HEADER_CLASS_NAME = "flex items-center justify-between gap-3";
const CHECKBOX_ROW_CLASS_NAME = "flex flex-wrap items-center gap-6";
const ERROR_CLASS_NAME = "text-[13px] leading-5 text-red-500";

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
    <section className={LAYOUT_CLASS_NAME}>
      <header>
        <h1 className={FORM_TITLE_CLASS_NAME}>
          {initial ? "폼 수정" : "폼 제작"}
        </h1>
      </header>

      <form
        className={FORM_BODY_CLASS_NAME}
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className={FIELD_CLASS_NAME}>
          <label className={FIELD_LABEL_CLASS_NAME} htmlFor={`${formId}-slug`}>
            주소
          </label>
          <input
            className={INPUT_CLASS_NAME}
            id={`${formId}-slug`}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="test"
            type="text"
            value={slug}
          />
          <p className={FIELD_DESCRIPTION_CLASS_NAME}>
            /form/{slug.trim() || "주소"} 로 열립니다.
          </p>
        </div>

        <div className={FIELD_CLASS_NAME}>
          <label className={FIELD_LABEL_CLASS_NAME} htmlFor={`${formId}-title`}>
            제목
          </label>
          <input
            className={INPUT_CLASS_NAME}
            id={`${formId}-title`}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="폼 상단에 크게 노출되는 문구"
            type="text"
            value={title}
          />
        </div>

        <div className={FIELD_CLASS_NAME}>
          <label
            className={FIELD_LABEL_CLASS_NAME}
            htmlFor={`${formId}-subtitle`}
          >
            부제목
          </label>
          <textarea
            className={TEXTAREA_CLASS_NAME}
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
            <div className={FIELD_GROUP_CLASS_NAME} key={draft.id}>
              <div className={FIELD_GROUP_HEADER_CLASS_NAME}>
                <span className={FORM_SECTION_LABEL_CLASS_NAME}>
                  텍스트 입력 필드 {index + 1}
                </span>
                <button
                  className={TEXT_BUTTON_CLASS_NAME}
                  disabled={drafts.length === 1}
                  onClick={() => removeDraft(draft.id)}
                  type="button"
                >
                  <X aria-hidden="true" className="size-4" />
                  제거
                </button>
              </div>

              <div className={FIELD_CLASS_NAME}>
                <label
                  className={FIELD_LABEL_CLASS_NAME}
                  htmlFor={`${controlId}-title`}
                >
                  타이틀
                </label>
                <input
                  className={INPUT_CLASS_NAME}
                  id={`${controlId}-title`}
                  onChange={(event) =>
                    updateDraft(draft.id, { title: event.target.value })
                  }
                  placeholder="이름"
                  type="text"
                  value={draft.title}
                />
              </div>

              <div className={FIELD_PAIR_CLASS_NAME}>
                <div className={FIELD_CLASS_NAME}>
                  <label
                    className={FIELD_LABEL_CLASS_NAME}
                    htmlFor={`${controlId}-placeholder`}
                  >
                    플레이스홀더
                  </label>
                  <input
                    className={INPUT_CLASS_NAME}
                    id={`${controlId}-placeholder`}
                    onChange={(event) =>
                      updateDraft(draft.id, { placeholder: event.target.value })
                    }
                    placeholder="홍길동"
                    type="text"
                    value={draft.placeholder}
                  />
                </div>
                <div className={FIELD_CLASS_NAME}>
                  <label
                    className={FIELD_LABEL_CLASS_NAME}
                    htmlFor={`${controlId}-description`}
                  >
                    보조 설명
                  </label>
                  <input
                    className={INPUT_CLASS_NAME}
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

              <div className={CHECKBOX_ROW_CLASS_NAME}>
                <label className={CHECKBOX_LABEL_CLASS_NAME}>
                  <input
                    checked={draft.required}
                    className={CHECKBOX_CLASS_NAME}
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
          className={SECONDARY_BUTTON_CLASS_NAME}
          onClick={addDraft}
          type="button"
        >
          <Plus aria-hidden="true" className="size-[18px]" />
          텍스트 입력 필드 추가
        </button>

        <div className={`pt-7 ${FORM_DIVIDER_CLASS_NAME}`}>
          <div className={CHECKBOX_ROW_CLASS_NAME}>
            <label className={CHECKBOX_LABEL_CLASS_NAME}>
              <input
                checked={published}
                className={CHECKBOX_CLASS_NAME}
                onChange={(event) => setPublished(event.target.checked)}
                type="checkbox"
              />
              공개
            </label>
          </div>

          {error && (
            <p className={ERROR_CLASS_NAME} role="alert">
              {error}
            </p>
          )}

          <button
            aria-disabled={!canSave}
            className={`${PRIMARY_BUTTON_CLASS_NAME} ${canSave ? PRIMARY_BUTTON_READY_CLASS_NAME : PRIMARY_BUTTON_IDLE_CLASS_NAME}`}
            disabled={!canSave || saving}
            type="submit"
          >
            {saving ? "저장 중" : "저장"}
          </button>
        </div>
      </form>
    </section>
  );
}
