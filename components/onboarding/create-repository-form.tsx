"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BookLock, Check } from "lucide-react";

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
      {/* 1. 저장소 이름 */}
      <section className="border-b border-code-border pb-7">
        <label
          htmlFor="repository-name"
          className="block text-[14px] font-semibold text-code-fg"
        >
          저장소 이름
          <span className="ml-1 text-accent-soft">*</span>
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[14px] text-code-faint">쉬었음.com /</span>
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
              error ? "repository-name-error" : "repository-name-hint"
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
        ) : (
          <p id="repository-name-hint" className="mt-2 text-[12.5px] text-code-faint">
            {repositorySlug
              ? `저장소 주소는 /study/${repositorySlug} 가 됩니다.`
              : "짧고 기억하기 쉬운 이름이 좋습니다. 공백은 하이픈으로 바뀝니다."}
          </p>
        )}
      </section>

      {/* 2. 저장소 공개 범위 */}
      <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-code-border py-7">
        <legend className="text-[14px] font-semibold text-code-fg">
          저장소 공개 범위
        </legend>

        <div className="flex items-center gap-4">
          {REPOSITORY_VISIBILITY_OPTIONS.map((option) => {
            const selected = repositoryVisibility === option.value;

            return (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 text-[13.5px] text-code-fg"
              >
                <input
                  type="radio"
                  name="visibility"
                  value={option.value}
                  checked={selected}
                  onChange={() => setRepositoryVisibility(option.value)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex size-4 shrink-0 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-code-bg ${
                    selected
                      ? "border-accent bg-accent text-white"
                      : "border-code-faint bg-code-panel"
                  }`}
                >
                  {selected && <Check className="size-2.5" strokeWidth={3} />}
                </span>
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 3. 생성 CTA — 알약 모양 */}
      <div className="mt-7 flex flex-col items-center gap-3">
        <button
          type="submit"
          className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-accent px-6 text-[15px] font-semibold text-white transition-colors duration-200 ease-out hover:bg-accent-soft"
        >
          <BookLock aria-hidden="true" className="size-[18px]" />
          저장소 생성
        </button>
        <p className="text-[12px] text-code-faint">
          생성 후에도 이름과 공개 범위는 설정에서 바꿀 수 있습니다.
        </p>
      </div>
    </form>
  );
}
