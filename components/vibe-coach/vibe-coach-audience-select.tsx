import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { vibeCoachAudienceImage } from "@/lib/vibe-coach/audience-images";
import type { VibeCoachAudience } from "@/lib/vibe-coach/types";
import { vibeCoachAudienceHref } from "@/lib/vibe-coach/urls";

/** 오디언스 선택 그리드 — 게임 캐릭터 선택처럼 카드를 나열하고 클릭하면 해당 오디언스로 이동한다. */
export function VibeCoachAudienceSelect({
  audiences,
}: {
  audiences: VibeCoachAudience[];
}) {
  if (audiences.length === 0) {
    return (
      <p className="m-0 text-sm text-[#5c6471]">아직 준비된 대상이 없습니다.</p>
    );
  }

  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:gap-4 lg:grid-cols-4">
      {audiences.map((audience) => {
        const { src, isCutout } = vibeCoachAudienceImage(audience.name);

        return (
          <li key={audience.slug} className="min-w-0">
            <Link
              href={vibeCoachAudienceHref(audience.slug)}
              className="group relative flex aspect-[4/5] w-full flex-col justify-end overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200 outline-none hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(0,99,193,0.45)] focus-visible:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#0063c1] focus-visible:ring-offset-2"
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 45vw, 300px"
                className={
                  isCutout
                    ? "object-contain object-bottom px-2 pt-2 transition-transform duration-300 group-hover:scale-[1.025]"
                    : "object-cover transition-transform duration-300 group-hover:scale-[1.06]"
                }
              />
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[rgba(12,17,27,0.82)] via-[rgba(12,17,27,0.36)] to-transparent"
              />
              <div className="relative flex min-w-0 items-center justify-between gap-2 px-3 pb-3 sm:px-4 sm:pb-4">
                <span className="min-w-0 text-base leading-[1.25] font-semibold tracking-[-0.03em] text-white sm:text-[24px] lg:text-[22px]">
                  {audience.name}
                </span>
                <span className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-white/18 text-white transition-colors duration-200 group-hover:bg-white group-hover:text-[#0063c1] sm:flex sm:size-12 lg:size-11">
                  <ArrowRight className="size-5 sm:size-6" aria-hidden />
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
