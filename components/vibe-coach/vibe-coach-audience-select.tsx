import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { VibeCoachAudience } from "@/lib/vibe-coach/types";
import { vibeCoachAudienceHref } from "@/lib/vibe-coach/urls";

const AUDIENCE_IMAGE = "/images/vibe-coach/audience-senior.webp";

/** 오디언스 선택 그리드 — 게임 캐릭터 선택처럼 카드를 나열하고 클릭하면 해당 오디언스로 이동한다. */
export function VibeCoachAudienceSelect({
  audiences,
}: {
  audiences: VibeCoachAudience[];
}) {
  if (audiences.length === 0) {
    return (
      <p className="m-0 text-sm text-[#5c6471]">
        아직 준비된 대상이 없습니다.
      </p>
    );
  }

  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:gap-4 lg:grid-cols-4">
      {audiences.map((audience) => (
        <li key={audience.slug} className="min-w-0">
          <Link
            href={vibeCoachAudienceHref(audience.slug)}
            className="group relative flex aspect-[4/5] w-full flex-col justify-end overflow-hidden rounded-2xl border border-[#e4e5e6] bg-[#f2f4f8] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200 outline-none hover:-translate-y-1 hover:border-[#0063c1] hover:shadow-[0_18px_36px_-18px_rgba(0,99,193,0.45)] focus-visible:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#0063c1] focus-visible:ring-offset-2"
          >
            <Image
              src={AUDIENCE_IMAGE}
              alt=""
              fill
              sizes="(max-width: 639px) 50vw, (max-width: 1023px) 45vw, 300px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.06]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-[rgba(12,17,27,0.82)] via-[rgba(12,17,27,0.18)] to-transparent"
            />
            <div className="relative flex min-w-0 items-center justify-between gap-2 px-3 pb-3 sm:px-4 sm:pb-4">
              <span className="min-w-0 truncate text-[15px] font-semibold tracking-[-0.02em] text-white sm:text-base">
                {audience.name}
              </span>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/18 text-white transition-colors duration-200 group-hover:bg-white group-hover:text-[#0063c1]">
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
