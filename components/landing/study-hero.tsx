import Link from "next/link";

/** 현재 제공 중인 스터디 기능을 소개하는 루트 페이지 히어로. */
export function StudyHero() {
  return (
    <section className="flex min-h-[400px] items-center bg-white px-6 py-12">
      <div className="mx-auto w-full max-w-[900px]">
        <div>
          <div className="flex flex-wrap items-center justify-center">
            <Link
              href="/study"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white no-underline transition-[background-color,transform] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985]"
            >
              시작하기
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
