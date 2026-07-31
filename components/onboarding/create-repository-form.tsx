"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type RepositoryVisibility = "private" | "public";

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

/** 이름 → URL 세그먼트. GitHub처럼 공백은 하이픈으로 치환한다. */
function toRepositorySlug(value: string) {
  return value.trim().replace(/\s+/g, "-");
}

export function CreateRepositoryForm() {
  const router = useRouter();
  const [repositoryName, setRepositoryName] = useState("");
  const [repositoryVisibility, setRepositoryVisibility] =
    useState<RepositoryVisibility>("private");
  const [error, setError] = useState("");

  const repositorySlug = toRepositorySlug(repositoryName);

  const createRepository = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!repositorySlug) {
      setError("저장소 이름을 입력해 주세요.");
      return;
    }

    if (!/^[\w가-힣.-]+$/.test(repositorySlug)) {
      setError("한글, 영문, 숫자와 -, _, . 만 사용할 수 있습니다.");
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
            저장소 이름
            <span className="ml-1 text-accent-soft">*</span>
          </label>
          <select
            id="repository-visibility"
            value={repositoryVisibility}
            onChange={(event) =>
              setRepositoryVisibility(event.target.value as RepositoryVisibility)
            }
            aria-label="저장소 공개 범위"
            className="h-9 min-w-[88px] rounded-md border border-code-border bg-code-panel pl-3 pr-8 text-[13px] text-code-fg outline-none transition-colors hover:border-code-faint focus:border-accent"
          >
            {REPOSITORY_VISIBILITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[14px] text-code-faint">닉네임 /</span>
          <input
            autoFocus
            id="repository-name"
            value={repositoryName}
            onChange={(event) => {
              setRepositoryName(event.target.value);
              if (error) setError("");
            }}
            placeholder="알고리즘-스터디"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? "repository-name-error"
                : repositorySlug
                  ? "repository-name-hint"
                  : undefined
            }
            className="h-10 min-w-0 flex-1 rounded-md border border-code-border bg-code-panel px-3 text-[14px] text-code-fg outline-none transition-colors placeholder:text-code-line hover:border-code-faint focus:border-accent"
          />
        </div>
        {error ? (
          <p
            id="repository-name-error"
            role="alert"
            className="mt-2 text-[12.5px] text-red-400"
          >
            {error}
          </p>
        ) : repositorySlug ? (
          <p id="repository-name-hint" className="mt-2 text-[12.5px] text-code-faint">
            저장소 주소는 /study/{repositorySlug} 가 됩니다.
          </p>
        ) : null}
      </section>

      {/* 생성 CTA — 알약 모양 */}
      <div className="mt-7 flex flex-col items-center">
        <button
          type="submit"
          className="flex h-[52px] w-full items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-white transition-colors duration-200 ease-out hover:bg-accent-soft"
        >
          저장소 생성
        </button>
      </div>
    </form>
  );
}
