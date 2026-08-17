"use client";

import { useId, useState } from "react";
import { Plus, X } from "lucide-react";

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
  FORM_SUBTITLE_CLASS_NAME,
  FORM_TITLE_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
  PRIMARY_BUTTON_IDLE_CLASS_NAME,
  SECONDARY_BUTTON_CLASS_NAME,
  TEXT_BUTTON_CLASS_NAME,
} from "@/lib/form/field-styles";

/** 저장 키는 서버에서 순서대로 부여하므로 편집 중에는 React 키만 관리한다. */
type FieldDraft = {
  id: number;
  title: string;
  description: string;
  placeholder: string;
  required: boolean;
  multiline: boolean;
};

const LAYOUT_CLASS_NAME =
  "mx-auto w-full max-w-[700px] px-5 pb-24 pt-12 max-[480px]:pb-16 max-[480px]:pt-8";
const INPUT_CLASS_NAME = `${FIELD_INPUT_CLASS_NAME} ${FIELD_IDLE_CLASS_NAME}`;
const TEXTAREA_CLASS_NAME = `${FIELD_TEXTAREA_CLASS_NAME} ${FIELD_IDLE_CLASS_NAME}`;
const FIELD_GROUP_CLASS_NAME = `flex flex-col gap-5 pt-7 ${FORM_DIVIDER_CLASS_NAME}`;
const FIELD_GROUP_HEADER_CLASS_NAME = "flex items-center justify-between gap-3";
const CHECKBOX_ROW_CLASS_NAME = "flex flex-wrap items-center gap-6";
const SAVE_NOTE_CLASS_NAME =
  "mt-3 text-[13px] leading-5 text-[rgba(13,13,13,0.52)]";

function createDraft(id: number): FieldDraft {
  return {
    id,
    title: "",
    description: "",
    placeholder: "",
    required: false,
    multiline: false,
  };
}

/** 제목·부제목·확인 버튼과 텍스트 입력 필드를 조립하는 폼 제작 화면. */
export function FormBuilder() {
  const formId = useId();
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [drafts, setDrafts] = useState<FieldDraft[]>([createDraft(0)]);
  const [nextId, setNextId] = useState(1);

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

  return (
    <section className={LAYOUT_CLASS_NAME}>
      <header>
        <h1 className={FORM_TITLE_CLASS_NAME}>폼 제작</h1>

      </header>

      <form className={FORM_BODY_CLASS_NAME}>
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
          <button
            className={`${PRIMARY_BUTTON_CLASS_NAME} ${PRIMARY_BUTTON_IDLE_CLASS_NAME}`}
            disabled
            type="button"
          >
            저장
          </button>

        </div>
      </form>
    </section>
  );
}
