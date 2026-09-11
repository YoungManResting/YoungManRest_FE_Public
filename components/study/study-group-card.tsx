import Image from "next/image";
import { MessageSquareText, UsersRound } from "lucide-react";
import type { ReactNode } from "react";

const FALLBACK_COVER = "/images/study/study-group-fallback.webp";

/** 스터디 그룹 카드 — 대표 이미지 + 이름 + 정원 + 소개. 1행 2개 그리드에 놓인다. */
export function StudyGroupCard({
  name,
  memberCount,
  capacity,
  description,
  imageUrl,
  action,
}: {
  name: string;
  memberCount: number;
  capacity: number;
  description: string;
  imageUrl?: string | null;
  action: ReactNode;
}) {
  const coverSrc = imageUrl ?? FALLBACK_COVER;

  const shell =
    "flex min-w-0 flex-col overflow-hidden rounded-xl border border-code-border";

  return (
    <article className={shell}>
      <div className="relative aspect-[7/4] w-full shrink-0 overflow-hidden">
        <Image
          src={coverSrc}
          alt={`${name} 스터디 그룹 대표 이미지`}
          fill
          sizes="(max-width: 767px) calc(100vw - 48px), 440px"
          className="object-cover"
        />
        <div className="absolute right-2 bottom-2 z-10">{action}</div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 px-2 py-3">
        <h3 className="truncate text-[15px] font-semibold leading-6 text-code-fg">
          {name}
        </h3>

        <p className="flex items-center gap-1.5 text-[12.5px] leading-5 text-code-dim">
          <UsersRound className="size-4 shrink-0" aria-hidden />
          <span>멤버 {memberCount} / {capacity} 명</span>
        </p>

        <div className="flex min-w-0 items-start gap-1.5 text-[12.5px] leading-5 text-code-dim">
          <MessageSquareText className="mt-0.5 size-4 shrink-0" aria-hidden />
          <div className="min-w-0">
            <p>소개</p>
            <p className="line-clamp-2 text-code-fg">
              {description || "소개가 아직 없습니다."}
            </p>
          </div>
        </div>
      </div>

    </article>
  );
}

/** 스터디 그룹 카드 그리드 — 넓은 화면에서는 1행에 2개. */
export function StudyGroupCardGrid({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 ${className}`}>
      {children}
    </div>
  );
}
