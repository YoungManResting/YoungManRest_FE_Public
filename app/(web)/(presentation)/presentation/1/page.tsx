"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const sections = [
  {
    id: "insight",
    number: "01",
    title: "빠르게 늘어나는 사용자",
    items: ["Codex: 주간 500만+", "Claude Code: 올해 2배"],
    body: "* 공식자료 기준",
  },
  {
    id: "opening",
    number: "02",
    title: "작업 흐름의 변화",
    items: ["개발자가 하는 일", "에이전트가 하는 일"],
    body: "개발자는 방향을 결정하고, 에이전트는 나아갑니다.",
  },
  {
    id: "use-cases",
    number: "03",
    title: "활용 사례",
    items: ["문제", "작업 흐름", "Goal"],
    body: "",
  },
];

const workflowSteps = [
  {
    direction: "right",
    label: "문제와 기존 이력서 양식 전달",
  },
  {
    direction: "left",
    label: "입력 구조 · 데이터 모델 분석",
  },
  {
    direction: "right",
    label: "필수 항목 · UX 방향 결정",
  },
  {
    direction: "left",
    label: "웹 지원서 입력 화면 구현",
  },
  {
    direction: "right",
    label: "실제 이력서로 검토 · 피드백",
  },
  {
    direction: "left",
    label: "저장 · PDF 출력 · 최종 검증",
  },
];

export default function PresentationOnePage() {
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(sections[0].id);

  useEffect(() => {
    const updatePageState = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollableHeight > 0 ? Math.min(100, (window.scrollY / scrollableHeight) * 100) : 0);

      const activationLine = window.innerHeight * 0.35;
      const currentSection = sections.reduce((current, section) => {
        const element = document.getElementById(section.id);
        return element && element.getBoundingClientRect().top <= activationLine ? section.id : current;
      }, sections[0].id);
      setActiveSection(currentSection);
    };

    updatePageState();
    window.addEventListener("scroll", updatePageState, { passive: true });
    window.addEventListener("resize", updatePageState);

    return () => {
      window.removeEventListener("scroll", updatePageState);
      window.removeEventListener("resize", updatePageState);
    };
  }, []);

  return (
    <div className="min-h-dvh bg-white text-zinc-900">
      <header aria-label="페이지 스크롤 진행률" className="fixed inset-x-0 top-0 z-20 h-1 bg-zinc-100">
        <div aria-hidden="true" className="h-full">
          <div className="h-full bg-[#0071E3] transition-[width] duration-150" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <aside className="fixed left-0 top-0 z-10 hidden h-dvh w-72 border-r border-zinc-200 bg-white px-7 py-10 lg:block">
        <nav aria-label="발표 목차" className="h-full overflow-y-auto">
          <p className="mb-7 text-base font-medium tracking-[0.16em] text-zinc-400">목차</p>
          <ol className="space-y-7">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  aria-current={activeSection === section.id ? "location" : undefined}
                  className={`group flex items-baseline gap-3 text-base font-semibold transition-colors ${
                    activeSection === section.id ? "text-[#0071E3]" : "text-zinc-900"
                  }`}
                  href={`#${section.id}`}
                >
                  <span
                    className={`text-base font-medium transition-colors ${
                      activeSection === section.id ? "text-[#0071E3]" : "text-zinc-400 group-hover:text-zinc-900"
                    }`}
                  >
                    {section.number}
                  </span>
                  <span className="group-hover:underline group-hover:underline-offset-4">{section.title}</span>
                </a>
                <ul
                  className={`mt-3 space-y-2 pl-8 text-base leading-6 transition-colors ${
                    activeSection === section.id ? "text-zinc-900" : "text-zinc-500"
                  }`}
                >
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <main className="mx-auto max-w-5xl px-6 pb-24 pt-20 lg:ml-72 lg:mr-0 lg:max-w-none lg:px-16 xl:px-24">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-[48px] font-semibold tracking-[-0.06em]">코딩 에이전트 활용 사례 공유</h1>
          <div className="mt-24 space-y-28">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28 border-t border-zinc-200 pt-8">
                <p className="text-base font-medium text-zinc-400">{section.number}</p>
                <h2 className="mt-3 text-[36px] font-semibold tracking-[-0.045em]">{section.title}</h2>
                {section.body && <p className="mt-7 max-w-2xl text-lg leading-8 text-zinc-600">{section.body}</p>}
                {section.id === "opening" ? (
                  <div className="mt-10 grid gap-4 sm:grid-cols-2">
                      <article className="rounded-3xl bg-[#F5F5F7] p-7 sm:p-9">
                        <div aria-hidden="true" className="text-5xl">🧑‍💻</div>
                        <p className="mt-8 text-base font-semibold text-zinc-500">개발자</p>
                        <h3 className="mt-2 text-2xl font-semibold tracking-tight">방향 결정</h3>
                        <ul className="mt-5 space-y-2 text-base leading-7 text-zinc-600">
                          <li>문제 정의</li>
                          <li>설계</li>
                          <li>보안</li>
                          <li>배포</li>
                          <li>최종 판단</li>
                        </ul>
                      </article>
                      <article className="rounded-3xl bg-[#F5F5F7] p-7 sm:p-9">
                        <div aria-hidden="true" className="text-5xl">🤖</div>
                        <p className="mt-8 text-base font-semibold text-zinc-500">코딩 에이전트</p>
                        <h3 className="mt-2 text-2xl font-semibold tracking-tight">지시 이행</h3>
                        <ul className="mt-5 space-y-2 text-base leading-7 text-zinc-600">
                          <li>코드 수정</li>
                          <li>테스트</li>
                          <li>오류 수정</li>
                          <li>문서 작성</li>
                        </ul>
                      </article>
                  </div>
                ) : section.id === "insight" ? (
                  <div className="mt-10 space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <article className="rounded-3xl bg-[#F5F5F7] p-7 sm:p-9">
                        <p className="text-base font-semibold text-zinc-500">Codex</p>
                        <p className="mt-7 text-6xl font-semibold tracking-[-0.06em]">500만+</p>
                        <p className="mt-2 text-lg font-semibold">주간 사용자</p>
                        <p className="mt-6 text-base leading-6 text-zinc-600">데스크톱 앱 출시 이후 6배 이상 증가</p>
                        <a
                          className="mt-7 inline-block text-base text-zinc-500 underline underline-offset-4"
                          href="https://openai.com/index/codex-for-knowledge-work/"
                          rel="noreferrer"
                          target="_blank"
                        >
                          OpenAI · 2026.06.02
                        </a>
                      </article>
                      <article className="rounded-3xl bg-[#F5F5F7] p-7 sm:p-9">
                        <p className="text-base font-semibold text-zinc-500">Claude Code</p>
                        <p className="mt-7 text-6xl font-semibold tracking-[-0.06em]">2배</p>
                        <p className="mt-2 text-lg font-semibold">주간 사용자 증가</p>
                        <p className="mt-6 text-base leading-6 text-zinc-600">2026년 1월 이후 · 비즈니스 구독은 4배</p>
                        <a
                          className="mt-7 inline-block text-base text-zinc-500 underline underline-offset-4"
                          href="https://www.anthropic.com/news/anthropic-raises-30-billion-series-g-funding-380-billion-post-money-valuation"
                          rel="noreferrer"
                          target="_blank"
                        >
                          Anthropic · 2026.02.12
                        </a>
                      </article>
                    </div>

                    <figure className="overflow-hidden rounded-3xl border border-zinc-200 bg-white p-3 sm:p-5">
                      <Image
                        alt="Codex 주간 사용자 500만 명, 데스크톱 앱 출시 이후 6배 이상 성장"
                        className="h-auto w-full rounded-2xl"
                        height={650}
                        src="/images/presentation/codex-user-growth.png"
                        width={1100}
                      />
                      <figcaption className="px-2 pb-1 pt-4 text-base leading-6 text-zinc-500">
                        OpenAI, The Next Era of Knowledge Work · 2026.06.02
                      </figcaption>
                    </figure>

                    <figure className="overflow-hidden rounded-3xl border border-zinc-200 bg-[#F3F0E8] p-3 sm:p-5">
                      <Image
                        alt="Claude Code의 긴 작업 실행 시간이 25분 미만에서 45분 이상으로 증가한 그래프"
                        className="h-auto w-full rounded-2xl"
                        height={2160}
                        src="/images/presentation/claude-code-autonomy-growth.png"
                        width={3840}
                      />
                    </figure>
                  </div>
                ) : (
                  <div className="mt-10 overflow-x-auto pb-2">
                    <div aria-label="개발자와 에이전트의 작업 시퀀스" className="min-w-[680px] overflow-hidden rounded-[24px] bg-[#F2F4F6] text-[#333D4B]">
                      <div className="border-b border-[#D1D6DB] px-10 py-8">
                        <p className="font-semibold text-[#3182F6]">문제</p>
                        <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                          유저들은 기존 이력서를 그대로 웹으로 옮기길 원했습니다.
                        </h3>
                        <Image
                          alt="임고봇 기간제교원 지원서 입력 화면"
                          className="mt-6 h-auto w-full border border-[#D1D6DB]"
                          height={500}
                          loading="eager"
                          src="/images/presentation/teacher-application-form.jpg"
                          width={800}
                        />
                      </div>

                      <div className="grid grid-cols-2 px-10 pt-8">
                        <div className="flex flex-col items-center">
                          <div aria-hidden="true" className="text-5xl">🧑‍💻</div>
                          <p className="mt-3 font-semibold">개발자</p>
                        </div>
                        <div className="flex flex-col items-center">
                          <div aria-hidden="true" className="text-5xl">🤖</div>
                          <p className="mt-3 font-semibold">에이전트</p>
                        </div>
                      </div>

                      <div className="relative pb-8 pt-5">
                        <div aria-hidden="true" className="absolute inset-y-0 left-1/4 w-px bg-[#D1D6DB]" />
                        <div aria-hidden="true" className="absolute inset-y-0 left-3/4 w-px bg-[#D1D6DB]" />
                        {workflowSteps.map((step) => (
                          <div key={step.label} className="relative h-24">
                            <p className="relative z-[1] mx-auto w-fit bg-[#F2F4F6] px-4 text-center font-semibold">
                              {step.label}
                            </p>
                            <svg
                              aria-label={step.direction === "right" ? "개발자에서 에이전트로" : "에이전트에서 개발자로"}
                              className="absolute left-1/4 top-10 h-6 w-1/2"
                              preserveAspectRatio="none"
                              viewBox="0 0 100 24"
                            >
                              <line
                                vectorEffect="non-scaling-stroke"
                                x1={step.direction === "right" ? 2 : 98}
                                x2={step.direction === "right" ? 98 : 2}
                                y1="12"
                                y2="12"
                                stroke="#6B9EFF"
                                strokeWidth="2"
                              />
                              <polyline
                                vectorEffect="non-scaling-stroke"
                                points={step.direction === "right" ? "92,5 98,12 92,19" : "8,5 2,12 8,19"}
                                fill="none"
                                stroke="#6B9EFF"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                              />
                            </svg>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-[#D1D6DB] px-10 py-8">
                        <p className="font-semibold text-[#3182F6]">Goal</p>
                        <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                          기존 이력서를 웹으로 옮길 수 있게 되었습니다.
                        </h3>
                        <div className="relative mt-6 aspect-[16/7] overflow-hidden bg-[#E5E8EB]">
                          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.62),transparent_55%)]" />
                          <Link
                            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0071E3] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#0077ED]"
                            href="/live"
                          >
                            구현 과정 보러가기
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
