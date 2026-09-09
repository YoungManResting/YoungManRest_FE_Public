import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { SITE_ORIGIN } from "@/lib/site";

import { createGameSlug, GAMES } from "@/lib/games/ai-competency-games";

const PAGE_PATH = "/ai-역량검사";
const PAGE_TITLE = "AI 역량검사 무료 게임 - 쉬었음.com";
const PAGE_DESCRIPTION =
  "AI 역량검사 전략게임을 무료로 연습하세요. 가위바위보, 도형 회전하기, 길 만들기 등 9가지 게임으로 순발력, 집중력, 공간지각력을 준비할 수 있습니다.";

const STRATEGY_GAME_GUIDE = `# 잡다 AI 역량검사 전략게임 FAQ｜9가지 게임 공략·측정 역량·무료 연습 방법

잡다 AI 역량검사, 신역검 전략게임을 처음 준비한다면 게임을 무작정 반복하기보다 각 게임이 어떤 능력을 요구하는지 이해한 뒤 연습하는 것이 좋습니다.

이 페이지에서는 가위바위보, 도형 회전하기, 약속 정하기, 길 만들기, 숫자 누르기, 도형 순서 기억하기, 고양이 술래잡기, 개수 비교하기, 마법약 만들기까지 9가지 전략게임을 무료로 연습할 수 있습니다.

본 서비스는 JOBDA의 공식 서비스가 아닌 독립적인 연습용 서비스이며 실제 역량검사의 화면, 문항, 제한시간, 난이도, 평가 방식과 차이가 있을 수 있습니다. 게임의 숨겨진 채점 공식을 추측하기보다 규칙 이해와 안정적인 문제 해결 능력을 높이는 것을 연습 목표로 삼는 것을 권장합니다.

## Q. 잡다 AI 역량검사 전략게임은 무엇인가요?

잡다 역량검사에서 게임 형태로 문제를 해결하는 영역입니다. 단순한 지식시험이라기보다 주어진 규칙을 이해하고 제한된 조건에서 정보를 기억하거나 판단하고 문제를 해결하는 과정을 수행합니다.

대표적으로 공간능력, 인지능력, 작업기억, 계획능력, 학습능력, 인지제어와 관련된 9가지 게임이 사용됩니다.

따라서 처음 보는 게임을 잘하는 요령을 외우는 것보다는 각 게임의 규칙을 충분히 이해하고, 실수 없이 안정적으로 수행할 수 있을 때까지 익숙해지는 것이 중요합니다.

## Q. 잡다 AI 역량검사에는 어떤 전략게임이 나오나요?

대표적인 전략게임은 다음 9가지입니다.

가위바위보, 도형 회전하기, 약속 정하기, 길 만들기, 숫자 누르기, 도형 순서 기억하기, 고양이 술래잡기, 개수 비교하기, 마법약 만들기입니다.

공식 공개 자료에서 제시하는 대표 측정 영역은 다음과 같습니다.

| 게임 | 대표 측정 영역 | 연습할 때 집중할 부분 |
|---|---|---|
| 가위바위보 | 인지능력 | 조건 전환, 빠른 판단 |
| 도형 회전하기 | 공간능력 | 정신적 회전·반전 |
| 약속 정하기 | 작업기억 | 정보 유지·분류·인출 |
| 길 만들기 | 계획능력 | 사전 계획, 경로 설계 |
| 숫자 누르기 | 인지제어 | 규칙 유지, 자동반응 억제 |
| 도형 순서 기억하기 | 작업기억 | 지속적인 기억 업데이트 |
| 고양이 술래잡기 | 작업기억 | 공간정보 유지·업데이트 |
| 개수 비교하기 | 인지능력 | 빠른 수량 비교 |
| 마법약 만들기 | 학습능력 | 피드백을 통한 규칙 학습 |

실제 평가는 하나의 능력만을 단독으로 사용하는 것이 아니므로 표의 역량은 각 게임의 핵심적인 연습 방향을 이해하기 위한 기준으로 보는 것이 좋습니다.`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "AI 역량검사",
    "AI 역량검사 게임",
    "AI 역량검사 무료",
    "AI 역량검사 전략게임",
    "잡다 AI 역량검사",
  ],
  alternates: {
    canonical: PAGE_PATH,
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_PATH,
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: "/images/ai-competency/ai-competency-hero.webp",
        width: 1536,
        height: 1024,
        alt: "AI 역량검사 전략게임 무료 연습 - 쉬었음.com",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/images/ai-competency/ai-competency-hero.webp"],
  },
};

const FAQS = [
  {
    question: "잡다 AI 역량검사 전략게임을 무료로 연습할 수 있나요?",
    answer: [
      "네. 이 페이지에서는 9가지 전략게임 유형을 무료로 반복 연습할 수 있습니다. 점수를 높이는 것만 목표로 하기보다 실제 검사 전에 규칙과 조작 방식, 정보 처리 방법에 익숙해지는 용도로 활용해 보세요.",
    ],
  },
  {
    question: "어떤 전략게임을 연습할 수 있나요?",
    answer: [
      "현재 다음 9가지 유형의 게임을 연습할 수 있습니다.",
      "가위바위보, 도형 회전하기, 약속 정하기, 길 만들기, 숫자 누르기, 도형 순서 기억하기, 고양이 술래잡기, 개수 비교, 마법약 만들기",
      "원하는 게임을 선택해 개별적으로 연습할 수 있습니다.",
    ],
  },
  {
    question: "처음 준비한다면 어떤 순서로 연습하는 것이 좋나요?",
    answer: [
      "먼저 9가지 게임을 한 번씩 경험하며 규칙을 파악하세요. 그다음 오답이 많거나 가장 어렵게 느껴진 게임을 골라 집중하는 편이 효율적입니다.",
      "약속 정하기·도형 순서 기억하기는 작업기억, 도형 회전하기·길 만들기는 공간 변환과 사전 계획, 가위바위보·숫자 누르기·개수 비교는 규칙 처리와 판단 속도처럼 필요한 방식이 다릅니다. 자신의 약점에 맞춰 연습 시간을 배분해 보세요.",
    ],
  },
  {
    question: "전략게임은 몇 번 정도 연습하는 것이 좋나요?",
    answer: [
      "정해진 횟수보다 규칙을 따로 생각하지 않아도 안정적으로 수행할 수 있는지를 기준으로 삼으세요. 처음 1~2회에는 규칙을 이해하고, 이후에는 정확도를 안정시킨 뒤 마지막에 판단 시간을 줄이는 흐름이 좋습니다.",
      "같은 게임을 오랫동안 연속해서 반복하면 피로 때문에 수행이 흔들릴 수 있으므로 짧은 세션으로 나누어 연습하는 것을 권장합니다.",
    ],
  },
  {
    question: "연습할 때 점수만 확인하면 되나요?",
    answer: [
      "점수보다 왜 틀렸는지를 구분하는 것이 더 도움이 됩니다. 규칙을 잘못 이해했는지, 기억에서 정보가 사라졌는지, 판단은 맞았지만 늦었는지, 급하게 눌러 오입력했는지를 살펴보세요.",
      "오답 원인에 따라 다음 연습 방법이 달라집니다. 예를 들어 가위바위보에서 조건을 반대로 읽는다면 속도보다 조건 확인 습관을, 도형 순서 기억하기에서 기억이 흐트러진다면 기억을 갱신하는 방식을 먼저 연습하는 것이 좋습니다.",
    ],
  },
  {
    question: "모든 게임에서 무조건 빨리 푸는 것이 좋은가요?",
    answer: [
      "아닙니다. 속도를 높이느라 규칙을 놓치거나 시행착오를 반복하면 안정적인 수행이 어려워집니다. 가위바위보나 숫자 누르기는 정확한 조건 처리가 먼저이고, 길 만들기나 도형 회전하기는 클릭 전에 계획하는 시간이 오히려 실수를 줄일 수 있습니다.",
      "정확도가 안정된 뒤에만 불필요한 생각 시간을 줄여 보세요. 게임마다 요구하는 사고 방식이 다르므로 하나의 공략을 모두에게 똑같이 적용할 필요는 없습니다.",
    ],
  },
  {
    question: "가위바위보는 어떻게 연습하면 좋나요?",
    answer: [
      "상대방의 패를 보자마자 누르기보다 현재 목표를 먼저 확인하세요. 조건이 이기기·지기·비기기처럼 바뀔 수 있다면 ‘조건 확인 → 상대 패 확인 → 답 선택’ 순서를 일정하게 유지하는 것이 좋습니다.",
      "조건이 바뀌는 순간에는 직전 규칙에 끌려 반대로 누르기 쉽습니다. 초기에는 천천히 정확히 처리하고, 조건과 패의 관계가 익숙해진 뒤 반응 시간을 줄여 보세요.",
    ],
  },
  {
    question: "도형 회전하기는 어떻게 연습하는 것이 좋나요?",
    answer: [
      "도형 전체를 한 번에 비교하기보다 모서리, 돌출부, 비대칭 부분처럼 눈에 띄는 기준점을 하나 정하세요. 그 기준점이 회전 뒤 어디로 이동하는지 추적하면 부담을 줄일 수 있습니다.",
      "회전과 반전을 혼동하지 않는 것도 중요합니다. 단순히 돌리면 되는지, 좌우나 상하 관계가 뒤집혀야 하는지를 먼저 판단하고 입력해 보세요.",
    ],
  },
  {
    question: "약속 정하기는 어떻게 기억하면 좋나요?",
    answer: [
      "사람별 문장을 통째로 외우기보다 요일·장소·메뉴·교통수단처럼 항목별로 묶어 기억해 보세요. 여러 정보를 유지하면서 질문에 필요한 정보만 정확히 꺼내는 것이 핵심입니다.",
      "질문이 ‘공통으로 선택한 것’인지 ‘아무도 선택하지 않은 것’인지 마지막 조건을 꼭 확인하세요. 기억한 내용이 맞아도 요구 조건을 반대로 이해하면 오답이 될 수 있습니다.",
    ],
  },
  {
    question: "길 만들기에서 실수를 줄이는 방법은 무엇인가요?",
    answer: [
      "‘클릭하면서 생각하기’보다 ‘생각한 뒤 클릭하기’가 좋습니다. 출발점과 목적지를 확인하고, 어느 위치에서 방향을 바꾸면 연결되는지 경로를 먼저 예상하세요.",
      "복잡한 문제는 모든 이동수단을 한 번에 해결하려 하지 말고 경로가 거의 정해진 것부터 처리해 보세요. 필요 이상으로 경로를 여러 번 바꾸기보다 단순한 경로를 찾는 연습이 도움이 됩니다.",
    ],
  },
  {
    question: "숫자 누르기는 어떤 점에 집중해야 하나요?",
    answer: [
      "단순히 빠르게 누르기보다 예외 규칙을 끝까지 유지하는 것이 중요합니다. 규칙 문장을 그대로 외우기보다 ‘2 건너뜀, 5 두 번’처럼 행동 중심으로 짧게 정리하면 수행 중 부담을 줄일 수 있습니다.",
      "시선이 다음 숫자로 먼저 이동하고 손이 뒤따라가도록 연습해 보세요. 손이 시선보다 앞서면 자동반응 때문에 실수가 생기기 쉽습니다.",
    ],
  },
  {
    question: "도형 순서 기억하기가 어렵습니다. 어떻게 연습해야 하나요?",
    answer: [
      "전체 순서를 계속 외우기보다 필요한 개수만큼의 짧은 기억 창을 유지한다고 생각하세요. 새 도형이 나오면 가장 오래된 정보를 버리고 새 정보를 넣으며 기억을 갱신합니다.",
      "도형에 짧은 이름을 붙여 기억하는 방법도 도움이 될 수 있습니다. 한 문제를 놓쳤다면 이전 오답을 계속 떠올리기보다 바로 현재 흐름으로 돌아오는 연습을 해보세요.",
    ],
  },
  {
    question: "고양이 술래잡기에서 위치를 잘 기억하는 방법은 무엇인가요?",
    answer: [
      "칸을 각각 따로 외우기보다 위치를 하나의 패턴으로 묶어 보세요. 예를 들어 대각선으로 이어진 위치는 각 좌표 대신 ‘왼쪽 위에서 오른쪽 아래로 이어지는 대각선’처럼 기억할 수 있습니다.",
      "화면이 사라진 직후 위치를 머릿속에서 한 번 복원해 보는 연습을 반복하면 시공간 정보를 유지하고 갱신하는 데 도움이 됩니다.",
    ],
  },
  {
    question: "개수 비교는 어떻게 하면 더 빠르게 풀 수 있나요?",
    answer: [
      "항목을 하나씩 세기보다 화면 전체를 넓게 보고 두 영역의 밀도와 분포를 먼저 비교해 보세요. 수량 차이가 클 때는 빠른 전체 판단이, 수량이 비슷할 때는 더 세심한 비교가 필요합니다.",
      "특정 구역만 보면 전체 수량을 잘못 판단할 수 있으므로 화면 중앙 부근에 시선을 두고 양쪽을 함께 비교하는 연습이 좋습니다.",
    ],
  },
  {
    question: "마법약 만들기 공략의 핵심은 무엇인가요?",
    answer: [
      "한 번의 결과만으로 규칙을 단정하지 말고, 결과 피드백을 바탕으로 가설을 계속 수정하세요. ‘현재 예상한 규칙은 무엇인가 → 이번 결과와 일치하는가 → 다음 판단을 어떻게 바꿀 것인가’의 흐름으로 생각하면 좋습니다.",
      "마법약 만들기는 단순 암기보다 피드백에서 정보를 얻어 다음 선택에 반영하는 학습 과정에 가깝습니다.",
    ],
  },
  {
    question: "게임 도중 한두 문제를 틀리면 망한 건가요?",
    answer: [
      "그렇게 판단할 근거는 없습니다. 이전 실수를 계속 생각하면 다음 문제까지 놓칠 가능성이 커집니다.",
      "특히 정보가 계속 갱신되는 게임에서는 과거 오답을 복기하려 하지 말고 현재 문제부터 다시 흐름을 잡으세요. 오답 뒤에 바로 정상적인 수행으로 돌아오는 연습도 실전 준비의 일부입니다.",
    ],
  },
  {
    question: "실제 AI 역량검사와 완전히 동일한 게임인가요?",
    answer: [
      "아닙니다. 이 페이지는 전략게임 유형의 규칙과 필요한 사고 방식에 익숙해지도록 만든 비공식 연습 콘텐츠입니다.",
      "실제 JOBDA 역량검사의 화면 구성, 문항 수, 제한시간, 난이도, 출제 순서, 세부 규칙과 평가 방식은 달라질 수 있습니다. 실제 응시 전에는 최신 공식 안내와 튜토리얼을 확인하세요.",
    ],
  },
  {
    question: "전략게임 결과만 좋으면 AI 역량검사에 합격할 수 있나요?",
    answer: [
      "그렇게 단정할 수 없습니다. 전략게임 연습의 목적은 특정 점수를 보장받는 것이 아니라, 규칙을 이해하고 자신의 판단 과정을 안정적으로 수행할 수 있게 준비하는 데 있습니다.",
      "연습 결과가 실제 평가 결과나 합격 여부를 보장하지는 않습니다.",
    ],
  },
];

export default function AiCompetencyAssessmentPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer.join("\n\n"),
      },
    })),
    url: `${SITE_ORIGIN}${PAGE_PATH}`,
  };

  return (
    <div className="min-w-0 bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <h1 className="mx-auto w-full max-w-[900px] text-balance pt-5 text-center text-[26px] font-bold leading-[1.3] tracking-[-0.03em] text-[#1d1d1f] md:px-6 md:pt-12 md:text-[34px] md:leading-[1.18]">
        AI 역량검사 전략게임을 무료로 연습해보세요
      </h1>
      {/*
      <figure className="mx-auto mt-8 w-full max-w-[900px] overflow-hidden rounded-2xl bg-[#f2f4f6] px-6 max-[640px]:px-5">
        <Image
          alt="가위바위보, 도형 회전하기, 길 만들기 등 AI 역량검사 전략게임을 상징하는 학습 도구"
          className="mx-auto aspect-[3/2] w-full max-w-[768px] object-cover"
          height={1024}
          priority
          sizes="(max-width: 900px) calc(100vw - 48px), 768px"
          src="/images/ai-competency/ai-competency-hero.webp"
          width={1536}
        />
      </figure>
      */}
      <div className="mx-auto grid w-full max-w-[900px] grid-cols-1 gap-3 py-6 min-[480px]:grid-cols-2 md:grid-cols-3 md:gap-4 md:px-6 md:py-12">
        {GAMES.map(({ title, competencies }) => (
          <Link
            key={title}
            href={`${PAGE_PATH}/${createGameSlug(title)}`}
            className="min-w-0 rounded-xl bg-[#f2f4f6] px-4 py-4 text-[#4e5968] no-underline transition-colors hover:bg-[#e5e8eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3182f6] md:px-6 md:py-5"
          >
            <div className="flex items-center gap-1">
              <h2 className="font-semibold text-[#333d4b]">{title}</h2>
              <ChevronRight aria-hidden="true" className="size-4 text-[#6b7684]" />
            </div>
            <div>
              <p className="mt-2 text-sm font-medium text-[#6b7684]">
                {competencies.map((competency) => `#${competency}`).join(" ")}
              </p>
            </div>
          </Link>
        ))}
      </div>
      <section className="mx-auto w-full min-w-0 max-w-[900px] pb-8 md:px-6 md:pb-12">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#1d1d1f]">
                {children}
              </h2>
            ),
            h2: ({ children }) => (
              <h3 className="mt-8 text-lg font-semibold text-[#333d4b]">{children}</h3>
            ),
            p: ({ children }) => <p className="mt-4 leading-7 text-[#4e5968]">{children}</p>,
            table: ({ children }) => (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm text-[#4e5968]">
                  {children}
                </table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border border-[#e5e8eb] bg-[#f2f4f6] px-4 py-3 font-semibold text-[#333d4b]">
                {children}
              </th>
            ),
            td: ({ children }) => <td className="border border-[#e5e8eb] px-4 py-3">{children}</td>,
          }}
        >
          {STRATEGY_GAME_GUIDE}
        </ReactMarkdown>
      </section>
      <section className="mx-auto w-full min-w-0 max-w-[900px] pb-8 md:px-6 md:pb-12">
        <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#1d1d1f]">
          자주 묻는 질문(FAQ)
        </h2>
        <dl className="mt-6 divide-y divide-[#e5e8eb]">
          {FAQS.map(({ question, answer }) => (
            <div key={question} className="py-6">
              <dt className="font-semibold text-[#333d4b]">Q. {question}</dt>
              <dd className="mt-3 flex gap-2 leading-7 text-[#4e5968]">
                <span className="font-semibold text-[#333d4b]">A.</span>
                <div className="space-y-2">
                  {answer.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
