import { ArrowRight, CalendarDays, CheckCircle2, Flag, ListChecks, Timer } from "lucide-react";
import Link from "next/link";

import { SITE_ORIGIN } from "@/lib/site";

const FAQS = [
  {
    question: "투두리스트는 어떤 사람에게 도움이 되나요?",
    answer:
      "해야 할 일이 머릿속에 흩어져 있거나, 오늘 할 일과 마감이 있는 일을 한 화면에서 정리하고 싶은 사람에게 적합합니다. 복잡한 프로젝트 관리 도구보다 개인 계획을 빠르게 적고 확인하는 데 초점을 둡니다.",
  },
  {
    question: "시작일과 마감일은 어떻게 사용하나요?",
    answer:
      "모든 계획에는 시작일을 지정합니다. 마감이 정해진 계획만 마감일을 추가하면 달력에서 기간을 한눈에 볼 수 있습니다. 마감일이 없는 계획은 시작한 날의 할 일로 간결하게 관리됩니다.",
  },
  {
    question: "오늘 탭에는 무엇이 표시되나요?",
    answer:
      "오늘이 시작일이거나 오늘이 마감 기간 안에 포함되는 계획을 모아 보여 줍니다. 달력을 따로 열지 않아도 지금 처리할 계획을 확인할 수 있습니다.",
  },
  {
    question: "계획을 완료하면 기록은 사라지나요?",
    answer:
      "완료한 계획도 목록과 달력의 기록으로 남습니다. 진행 중인 계획과 구분되어, 어떤 일을 끝냈는지 되돌아볼 수 있습니다.",
  },
];

const FEATURES = [
  {
    icon: CalendarDays,
    title: "월간 캘린더",
    description: "시작일과 마감일 사이의 기간을 막대로 확인하며 한 달의 흐름을 계획합니다.",
  },
  {
    icon: ListChecks,
    title: "날짜별 목록",
    description: "계획을 날짜 기준으로 정리하고 필요한 순서로 살펴볼 수 있습니다.",
  },
  {
    icon: Timer,
    title: "오늘에 집중",
    description: "오늘 진행할 계획만 모아 현재 해야 할 일에 집중할 수 있습니다.",
  },
  {
    icon: Flag,
    title: "목표를 위한 기록",
    description: "작은 계획을 남기고 완료 상태를 확인하며 꾸준한 실행을 이어갑니다.",
  },
];

export function TodoListLanding({ isAuthenticated }: { isAuthenticated: boolean }) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "쉬었음.com 투두리스트",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    url: `${SITE_ORIGIN}/todolist`,
    description: "시작일과 선택 마감일을 달력과 목록으로 정리하는 개인 투두리스트입니다.",
  };

  return (
    <article className="mx-auto w-full max-w-[960px] px-5 pb-16 pt-12 sm:px-8 sm:pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="max-w-[720px]">
        <h1 className="text-balance text-[38px] font-extrabold leading-[1.12] tracking-[-0.045em] text-[#171719] sm:text-[56px]">
          오늘의 계획을
          <br />
          달력 위에서 가볍게 정리하세요.
        </h1>
        <p className="mt-6 max-w-[620px] text-[17px] leading-8 text-[#636366] sm:text-lg">
          쉬었음.com 투두리스트는 시작일을 기준으로 계획을 기록하고, 필요한 경우 마감일을 더해
          일정의 흐름을 살펴볼 수 있는 개인 계획 도구입니다. 오늘 해야 할 일부터 한 달의 중요한
          일정까지, 복잡한 설정 없이 한곳에서 정리해 보세요.
        </p>
        <Link
          href={isAuthenticated ? "/todolist/today" : "/login"}
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#0a84ff] px-6 text-[15px] font-bold text-white no-underline shadow-[0_10px_28px_rgba(10,132,255,0.24)] transition-colors hover:bg-[#0077e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff]"
        >
          {isAuthenticated ? "오늘 계획 확인하기" : "무료로 계획 시작하기"}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </header>

      <section className="mt-20" aria-labelledby="todo-features-title">
        <p className="text-sm font-bold text-[#0a84ff]">한 화면에서 이어지는 계획</p>
        <h2 id="todo-features-title" className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-[#171719]">
          기록한 계획을 실행하기 쉬운 형태로 바꿉니다.
        </h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <section key={title} className="rounded-2xl bg-[#f7f7f9] p-6">
              <Icon aria-hidden className="size-6 text-[#0a84ff]" />
              <h3 className="mt-5 text-lg font-bold text-[#171719]">{title}</h3>
              <p className="mt-2 leading-7 text-[#636366]">{description}</p>
            </section>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-10 border-y border-[#e5e5ea] py-12 sm:grid-cols-[0.9fr_1.1fr] sm:gap-16" aria-labelledby="todo-method-title">
        <div>
          <p className="text-sm font-bold text-[#0a84ff]">계획을 쓰는 방법</p>
          <h2 id="todo-method-title" className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-[#171719]">
            크게 적고,
            <br />
            오늘 할 일로 나눕니다.
          </h2>
        </div>
        <ol className="space-y-6">
          {[
            ["01", "계획의 시작일을 정합니다.", "무엇을 언제부터 할지 정하면 달력과 오늘 목록에 자연스럽게 배치됩니다."],
            ["02", "마감이 있다면 날짜를 더합니다.", "시험, 제출, 약속처럼 끝나는 날이 있는 계획만 마감일을 추가해 기간을 확인합니다."],
            ["03", "오늘 탭에서 실행합니다.", "오늘에 해당하는 계획을 확인하고 완료 표시로 실행의 흐름을 남깁니다."],
          ].map(([number, title, description]) => (
            <li key={number} className="flex gap-4">
              <span className="pt-0.5 text-sm font-extrabold text-[#0a84ff]">{number}</span>
              <div>
                <h3 className="font-bold text-[#171719]">{title}</h3>
                <p className="mt-1 leading-7 text-[#636366]">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20" aria-labelledby="todo-faq-title">
        <p className="text-sm font-bold text-[#0a84ff]">자주 묻는 질문</p>
        <h2 id="todo-faq-title" className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-[#171719]">
          투두리스트 사용 전 알아두세요.
        </h2>
        <dl className="mt-8 divide-y divide-[#e5e5ea]">
          {FAQS.map(({ question, answer }) => (
            <div key={question} className="py-6">
              <dt className="flex gap-3 font-bold text-[#171719]">
                <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-[#0a84ff]" />
                {question}
              </dt>
              <dd className="mt-3 pl-7 leading-7 text-[#636366]">{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}
