import Link from "next/link";

import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  UsersIcon,
} from "@/components/icons";

const STUDY_FEATURES = ["스터디 만들기", "멤버 초대", "일정과 문제 관리"];

/** 현재 제공 중인 스터디 기능을 소개하는 루트 페이지 히어로. */
export function StudyHero() {
  return (
    <section className="flex min-h-[400px] items-center bg-[radial-gradient(120%_120%_at_50%_0%,#eef4ff_0%,#ffffff_60%)] px-6 py-12">
      <div className="mx-auto grid w-full max-w-[900px] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <p className="mb-4 text-sm font-semibold tracking-[-0.01em] text-[#0062fd]">
            ALGORITHM STUDY SPACE
          </p>
          <h1 className="text-[clamp(2.35rem,5vw,3.5rem)] font-extrabold leading-[1.18] tracking-[-0.04em] text-[#1d1d1f]">
            혼자 푸는 문제를,
            <br />
            <span className="text-[#0a84ff]">함께 성장하는 스터디로</span>
          </h1>
          <p className="mt-5 max-w-[34ch] text-[clamp(1.05rem,2vw,1.2rem)] leading-relaxed text-[#6e6e73]">
            알고리즘 스터디를 만들고 멤버를 초대하세요. 문제를 풀고 서로의
            풀이를 나누는 시간을 한곳에 모읍니다.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/study"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#3182f6] px-5 py-3 text-sm font-semibold text-white no-underline transition-transform hover:-translate-y-0.5 hover:bg-[#1f72e6]"
            >
              스터디 시작하기
              <ArrowRightIcon className="size-4" />
            </Link>
            <span className="text-sm text-[#6e6e73]">무료로 시작할 수 있어요.</span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[360px] rounded-[24px] border border-black/[0.08] bg-white p-5 shadow-[0_24px_56px_rgba(15,23,42,0.12)] sm:p-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-[14px] bg-[#0a84ff]/10 text-[#0a84ff]">
              <UsersIcon className="size-6" />
            </span>
            <span className="rounded-full bg-[#eaf5ef] px-2.5 py-1 text-xs font-semibold text-[#278451]">
              모집 중
            </span>
          </div>
          <p className="mt-6 text-sm font-semibold text-[#6e6e73]">이번 주 스터디</p>
          <p className="mt-1 text-xl font-bold tracking-[-0.02em] text-[#1d1d1f]">
            알고리즘 집중반
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-[#6e6e73]">
            <CalendarIcon className="size-4 text-[#0a84ff]" />
            매주 수요일 저녁 9시
          </div>

          <ul className="mt-6 space-y-3 border-t border-[#f2f3f4] pt-5">
            {STUDY_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5 text-sm text-[#3f3f44]">
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#0a84ff] text-white">
                  <CheckIcon className="size-3" />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
