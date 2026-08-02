"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";

type RepositoryVisibility = "private" | "public";

type CreateRepositoryFormProps = {
  /** GitHub App 인증에서 얻은 실제 GitHub 로그인명. */
  githubLogin?: string;
};

const REPOSITORY_VISIBILITY_OPTIONS: {
  value: RepositoryVisibility;
  label: string;
}[] = [
  {
    value: "public",
    label: "공개",
  },
  {
    value: "private",
    label: "비공개",
  },
];

const MAX_LENGTH = 100;

/** 영문 소문자·숫자로 이루어진 토큰을 하이픈으로 연결한 형태만 허용한다. */
const REPOSITORY_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 입력할 때마다 실시간으로 검사하는 정책. */
const REPOSITORY_NAME_RULES: {
  id: string;
  label: string;
  test: (slug: string) => boolean;
}[] = [
  {
    id: "charset",
    label: "영문 소문자와 숫자, 하이픈(-)만 사용",
    test: (slug) => /^[a-z0-9-]+$/.test(slug),
  },
  {
    id: "hyphen",
    label: "하이픈(-)으로 시작하거나 끝나지 않고, 연속 사용하지 않음",
    test: (slug) => !/^-|-$|--/.test(slug),
  },
  {
    id: "length",
    label: `최대 ${MAX_LENGTH}자까지 입력`,
    test: (slug) => slug.length <= MAX_LENGTH,
  },
];

/** 이름 → URL 세그먼트. GitHub처럼 공백은 하이픈으로 치환한다. */
function toRepositorySlug(value: string) {
  return value.trim().replace(/\s+/g, "-");
}

export function CreateRepositoryForm({ githubLogin }: CreateRepositoryFormProps) {
  const router = useRouter();
  const [repositoryName, setRepositoryName] = useState("");
  const [repositoryVisibility, setRepositoryVisibility] =
    useState<RepositoryVisibility>("private");
  const [error, setError] = useState("");

  const repositorySlug = toRepositorySlug(repositoryName);
  const touched = repositorySlug.length > 0;
  const valid = REPOSITORY_NAME_PATTERN.test(repositorySlug) && repositorySlug.length <= MAX_LENGTH;

  const createRepository = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!repositorySlug) {
      setError("저장소 이름을 입력해 주세요.");
      return;
    }

    if (!valid) {
      setError("저장소 이름 규칙을 확인해 주세요.");
      return;
    }

    router.push(`/study/${encodeURIComponent(repositorySlug)}`);
  };

  return (
    <form onSubmit={createRepository} className="mt-8">
      {/* 저장소 이름과 공개 범위 */}
      <section className="pb-7">
        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor="repository-name"
            className="block text-[14px] font-semibold text-code-fg"
          >
            내 GitHub 저장소 이름
            <span className="ml-1 text-accent-soft">*</span>
          </label>
          <select
            id="repository-visibility"
            value={repositoryVisibility}
            onChange={(event) =>
              setRepositoryVisibility(event.target.value as RepositoryVisibility)
            }
            aria-label="저장소 공개 범위"
            className="mr-2 h-8 rounded-md border border-code-border bg-code-panel px-2 text-[13px] text-code-fg outline-none transition-colors hover:border-code-faint focus:border-accent"
          >
            {REPOSITORY_VISIBILITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[14px] text-code-faint">
            {githubLogin ?? "연결된 GitHub 계정"} /
          </span>
          <input
            autoFocus
            id="repository-name"
            value={repositoryName}
            onChange={(event) => {
              setRepositoryName(event.target.value.slice(0, MAX_LENGTH));
              if (error) setError("");
            }}
            placeholder="algorithm-study"
            autoComplete="off"
            maxLength={MAX_LENGTH}
            aria-invalid={touched ? !valid : undefined}
            aria-describedby="repository-name-rules"
            className={`h-10 min-w-0 flex-1 rounded-md border bg-code-panel px-3 text-[14px] text-code-fg outline-none transition-colors placeholder:text-code-line hover:border-code-faint focus:border-accent ${
              touched
                ? valid
                  ? "border-emerald-500/70"
                  : "border-red-400/70"
                : "border-code-border"
            }`}
          />
        </div>

        {/* 로그인명 연동 전에는 예시 계정으로 주소 형태를 보여 준다. */}
        <p
          className="mt-2.5 min-h-5 break-all text-[12.5px] leading-5 text-code-faint"
          aria-hidden={!(touched && valid)}
        >
          {touched && valid
            ? `https://github.com/${githubLogin ?? "example"}/${repositorySlug}`
            : "\u00a0"}
        </p>

        {/* 실시간 검사 결과 — 입력할 때마다 규칙별 가능/불가능 표시 */}
        <div id="repository-name-rules" aria-live="polite">
          <p
            className={`mt-2.5 flex items-center gap-1.5 text-[12.5px] leading-5 ${
              !touched
                ? "text-code-faint"
                : valid
                  ? "text-emerald-400"
                  : "text-red-400"
            }`}
          >
            {touched ? (
              valid ? (
                <>
                  <Check aria-hidden="true" className="size-[14px] shrink-0" />
                  <span>사용할 수 있는 이름입니다.</span>
                </>
              ) : (
                <>
                  <X aria-hidden="true" className="size-[14px] shrink-0" />
                  <span>사용할 수 없는 이름입니다. 아래 규칙을 확인해 주세요.</span>
                </>
              )
            ) : (
              <span>저장소 이름을 입력해 주세요.</span>
            )}
          </p>

          <ul className="mt-2.5 space-y-1.5 text-[12.5px] leading-5">
            {REPOSITORY_NAME_RULES.map((rule) => {
              const passed = touched && rule.test(repositorySlug);
              const failed = touched && !passed;

              return (
                <li
                  key={rule.id}
                  className={`flex items-start gap-2 ${
                    !touched
                      ? "text-code-faint"
                      : passed
                        ? "text-emerald-400"
                        : "text-red-400"
                  }`}
                >
                  {passed ? (
                    <Check
                      aria-hidden="true"
                      className="mt-[3px] size-[13px] shrink-0"
                    />
                  ) : failed ? (
                    <X aria-hidden="true" className="mt-[3px] size-[13px] shrink-0" />
                  ) : (
                    <span aria-hidden="true" className="text-code-line">
                      •
                    </span>
                  )}
                  <span>{rule.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {error && (
          <p role="alert" className="mt-2.5 text-[12.5px] text-red-400">
            {error}
          </p>
        )}
      </section>

      {/* 생성 CTA — 알약 모양 */}
      <div className="mt-7 flex flex-col items-center">
        <button
          type="submit"
          aria-disabled={!valid}
          className={`flex h-[52px] w-full items-center justify-center rounded-full px-6 text-[15px] font-semibold text-white transition-colors duration-200 ease-out ${
            valid ? "bg-accent hover:bg-accent-soft" : "bg-accent/40 hover:bg-accent/50"
          }`}
        >
          저장소 생성
        </button>
      </div>
    </form>
  );
}
