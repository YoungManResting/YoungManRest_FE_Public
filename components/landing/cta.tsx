import { GithubIcon } from "@/components/icons";
import { Reveal } from "./reveal";
import { GhostButton, PrimaryButton } from "./ui";

export function Cta() {
  return (
    <section
      id="start"
      className="desktop grain relative isolate scroll-mt-16 overflow-hidden border-t border-white/5 px-4 py-24 sm:py-32"
    >
      <div className="relative mx-auto max-w-3xl text-center">
        <Reveal>
          <p className="font-mono text-[12.5px] text-syn-comment">
            {"// 쉬었음, 이제 시작했음."}
          </p>
          <h2 className="mt-4 text-[30px] font-semibold leading-[1.25] tracking-tight text-white sm:text-[44px]">
            쉬었음이라 적고,
            <br />
            준비 중이라 읽습니다
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-white/55 sm:text-base">
            혼자 버티는 시간을 함께 기록하는 시간으로. 오늘 스터디를 만들고 첫
            문제를 올려보세요.
          </p>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <PrimaryButton>스터디 만들기</PrimaryButton>
            <GhostButton>
              <GithubIcon className="size-4" />
              GitHub으로 계속하기
            </GhostButton>
          </div>

          <div className="mx-auto mt-8 max-w-md rounded-xl border border-white/[0.08] bg-black/45 px-4 py-3 text-left font-mono text-[12.5px] backdrop-blur">
            <span className="text-syn-comment">$ </span>
            <span className="text-code-fg">npx create-study@latest 쉬었음</span>
            <span className="caret ml-1 align-middle" aria-hidden="true" />
          </div>

          <p className="mt-5 text-[12.5px] text-white/40">
            무료로 시작하고, 스터디원 6명까지 초대할 수 있어요.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
