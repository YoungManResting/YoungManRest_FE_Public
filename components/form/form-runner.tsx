"use client";

import { useId, useRef, useState, type FormEvent } from "react";

import { ApiError, csrfHeader, request } from "@/lib/api-client";
import {
  FIELD_CLASS_NAME,
  FIELD_DESCRIPTION_CLASS_NAME,
  FIELD_ERROR_TEXT_CLASS_NAME,
  FIELD_IDLE_CLASS_NAME,
  FIELD_INPUT_CLASS_NAME,
  FIELD_INVALID_CLASS_NAME,
  FIELD_LABEL_CLASS_NAME,
  FIELD_REQUIRED_MARK_CLASS_NAME,
  FIELD_TEXTAREA_CLASS_NAME,
  FORM_BODY_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
  PRIMARY_BUTTON_IDLE_CLASS_NAME,
  PRIMARY_BUTTON_READY_CLASS_NAME,
  SECONDARY_BUTTON_CLASS_NAME,
} from "@/lib/form/field-styles";
import { takeSubmitSlot } from "@/lib/form/rate-limit";
import type { FormTextField } from "@/lib/form/types";

const SUBMIT_LABEL = "확인";

const FORM_ERROR_CLASS_NAME = "text-[13px] leading-5 text-red-500";
const DONE_CLASS_NAME =
  "mt-11 rounded-2xl border border-[rgba(13,13,13,0.12)] px-7 py-9 max-[480px]:px-5 max-[480px]:py-7";
const DONE_TITLE_CLASS_NAME =
  "m-0 text-[19px] font-semibold leading-7 text-[#0d0d0d]";
const DONE_TEXT_CLASS_NAME =
  "mt-2.5 mb-6 text-[14px] leading-[1.6] text-[rgba(13,13,13,0.62)]";

type FormRunnerProps = {
  slug: string;
  fields: FormTextField[];
};

export function FormRunner({ slug, fields }: FormRunnerProps) {
  const formId = useId();
  const submitHistory = useRef<number[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const ready = fields.every(
    (field) => !field.required || (values[field.key] ?? "").trim().length > 0,
  );

  const updateValue = (key: string, value: string) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setFieldErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
    setFormError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextFieldErrors: Record<string, string> = {};
    for (const field of fields) {
      if (field.required && !(values[field.key] ?? "").trim()) {
        nextFieldErrors[field.key] = "필수 항목입니다.";
      }
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setFormError("필수 항목을 모두 입력해 주세요.");
      return;
    }

    const slot = takeSubmitSlot(submitHistory.current);
    submitHistory.current = slot.history;

    if (!slot.allowed) {
      setFormError(
        `제출이 너무 잦습니다. ${slot.retryAfterSeconds}초 뒤에 다시 시도해 주세요.`,
      );
      return;
    }

    setFieldErrors({});
    setFormError("");
    setSubmitting(true);

    try {
      const csrf = await csrfHeader();
      await request(`/api/forms/${slug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrf },
        body: JSON.stringify({ answers: values }),
      });
      setSubmitted(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        setFormError("제출이 너무 잦습니다. 잠시 후 다시 시도해 주세요.");
      } else {
        setFormError(
          error instanceof Error ? error.message : "제출에 실패했습니다.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <section className={DONE_CLASS_NAME} role="status">
        <h2 className={DONE_TITLE_CLASS_NAME}>제출이 완료되었습니다</h2>
        <p className={DONE_TEXT_CLASS_NAME}>
          소중한 응답 감사합니다. 확인 후 안내드리겠습니다.
        </p>
        <button
          className={SECONDARY_BUTTON_CLASS_NAME}
          onClick={() => {
            setValues({});
            setSubmitted(false);
          }}
          type="button"
        >
          다시 작성하기
        </button>
      </section>
    );
  }

  return (
    <form className={FORM_BODY_CLASS_NAME} noValidate onSubmit={submit}>
      {fields.map((field) => {
        const controlId = `${formId}-${field.key}`;
        const descriptionId = field.description
          ? `${controlId}-description`
          : undefined;
        const errorMessage = fieldErrors[field.key];
        const errorId = errorMessage ? `${controlId}-error` : undefined;
        const describedBy =
          [descriptionId, errorId].filter(Boolean).join(" ") || undefined;
        const controlClassName = `${
          field.multiline ? FIELD_TEXTAREA_CLASS_NAME : FIELD_INPUT_CLASS_NAME
        } ${errorMessage ? FIELD_INVALID_CLASS_NAME : FIELD_IDLE_CLASS_NAME}`;

        return (
          <div className={FIELD_CLASS_NAME} key={field.key}>
            <label className={FIELD_LABEL_CLASS_NAME} htmlFor={controlId}>
              {field.title}
              {field.required && (
                <span
                  aria-hidden="true"
                  className={FIELD_REQUIRED_MARK_CLASS_NAME}
                >
                  *
                </span>
              )}
            </label>
            {field.description && (
              <p className={FIELD_DESCRIPTION_CLASS_NAME} id={descriptionId}>
                {field.description}
              </p>
            )}
            {field.multiline ? (
              <textarea
                aria-describedby={describedBy}
                aria-invalid={Boolean(errorMessage)}
                aria-required={field.required ? true : undefined}
                className={controlClassName}
                id={controlId}
                name={field.key}
                onChange={(event) => updateValue(field.key, event.target.value)}
                placeholder={field.placeholder}
                rows={5}
                value={values[field.key] ?? ""}
              />
            ) : (
              <input
                aria-describedby={describedBy}
                aria-invalid={Boolean(errorMessage)}
                aria-required={field.required ? true : undefined}
                className={controlClassName}
                id={controlId}
                name={field.key}
                onChange={(event) => updateValue(field.key, event.target.value)}
                placeholder={field.placeholder}
                type="text"
                value={values[field.key] ?? ""}
              />
            )}
            {errorMessage && (
              <p className={FIELD_ERROR_TEXT_CLASS_NAME} id={errorId} role="alert">
                {errorMessage}
              </p>
            )}
          </div>
        );
      })}

      {formError && (
        <p className={FORM_ERROR_CLASS_NAME} role="alert">
          {formError}
        </p>
      )}

      <button
        aria-disabled={!ready}
        className={`${PRIMARY_BUTTON_CLASS_NAME} ${
          ready ? PRIMARY_BUTTON_READY_CLASS_NAME : PRIMARY_BUTTON_IDLE_CLASS_NAME
        }`}
        disabled={submitting}
        type="submit"
      >
        {submitting ? "전송 중" : SUBMIT_LABEL}
      </button>
    </form>
  );
}
