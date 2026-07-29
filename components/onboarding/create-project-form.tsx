"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BookLock, Globe2, Lock } from "lucide-react";

type Visibility = "private" | "public";

const VISIBILITY_OPTIONS: {
  value: Visibility;
  label: string;
  description: string;
  Icon: typeof Lock;
}[] = [
  {
    value: "private",
    label: "비공개",
    description: "초대한 스터디 멤버만 저장소를 보고 풀이를 남길 수 있습니다.",
    Icon: Lock,
  },
  {
    value: "public",
    label: "공개",
    description: "누구나 저장소를 볼 수 있고, 멤버만 풀이를 남길 수 있습니다.",
    Icon: Globe2,
  },
];

/** 이름 → URL 세그먼트. GitHub처럼 공백은 하이픈으로 치환한다. */
function toSlug(value: string) {
  return value.trim().replace(/\s+/g, "-");
}

export function CreateProjectForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [error, setError] = useState("");

  const slug = toSlug(name);

  const createProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!slug) {
      setError("프로젝트 이름을 입력해 주세요.");
      return;
    }

    if (!/^[\w가-힣.-]+$/.test(slug)) {
      setError("한글, 영문, 숫자와 -, _, . 만 사용할 수 있습니다.");
      return;
    }

    router.push(`/study/${encodeURIComponent(slug)}`);
  };

  return (
    <form onSubmit={createProject} className="mt-8">
      {/* 1. 프로젝트 이름 */}
      <section className="border-b border-code-border pb-7">
        <label
          htmlFor="project-name"
          className="block text-[14px] font-semibold text-code-fg"
        >
          프로젝트 이름
          <span className="ml-1 text-accent-soft">*</span>
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[14px] text-code-faint">쉬었음.com /</span>
          <input
            autoFocus
            id="project-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError("");
            }}
            placeholder="알고리즘-스터디"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? "project-name-error" : "project-name-hint"
            }
            className="h-10 min-w-0 flex-1 rounded-md border border-code-border bg-code-panel px-3 text-[14px] text-code-fg outline-none transition-colors placeholder:text-code-line hover:border-code-faint focus:border-accent"
          />
        </div>
        {error ? (
          <p
            id="project-name-error"
            role="alert"
            className="mt-2 text-[12.5px] text-red-400"
          >
            {error}
          </p>
        ) : (
          <p id="project-name-hint" className="mt-2 text-[12.5px] text-code-faint">
            {slug
              ? `프로젝트 주소는 /study/${slug} 가 됩니다.`
              : "짧고 기억하기 쉬운 이름이 좋습니다. 공백은 하이픈으로 바뀝니다."}
          </p>
        )}
      </section>

      {/* 2. 저장소 공개 범위 */}
      <fieldset className="border-b border-code-border py-7">
        <legend className="text-[14px] font-semibold text-code-fg">
          저장소 공개 범위
        </legend>

        <div className="mt-3 space-y-3">
          {VISIBILITY_OPTIONS.map((option) => {
            const selected = visibility === option.value;

            return (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3.5 transition-colors ${
                  selected
                    ? "border-accent bg-accent/10"
                    : "border-code-border bg-code-panel hover:border-code-faint"
                }`}
              >
                <input
                  type="radio"
                  name="visibility"
                  value={option.value}
                  checked={selected}
                  onChange={() => setVisibility(option.value)}
                  className="mt-1 size-4 shrink-0 accent-[var(--color-accent)]"
                />
                <option.Icon
                  aria-hidden="true"
                  className={`mt-0.5 size-[18px] shrink-0 ${
                    selected ? "text-accent-soft" : "text-code-dim"
                  }`}
                />
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-semibold text-code-fg">
                    {option.label}
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-5 text-code-faint">
                    {option.description}
                  </span>
                </span>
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
          프로젝트 생성
        </button>
        <p className="text-[12px] text-code-faint">
          생성 후에도 이름과 공개 범위는 설정에서 바꿀 수 있습니다.
        </p>
      </div>
    </form>
  );
}
