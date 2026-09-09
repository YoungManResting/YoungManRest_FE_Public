import Link from "next/link";

import { GAME_CONTENT_WIDTH_CLASS } from "@/components/games/shared/game-layout";

export type GameSeoContent = {
  image: string;
  description: string;
  skill: string;
  overview: string;
  practiceSteps: string[];
  faqs: Array<{ question: string; answer: string }>;
};

export const GAME_SEO_CONTENT: Record<string, GameSeoContent> = {
  "가위바위보": {
    image: "rps.webp",
    description:
      "AI 역량검사 가위바위보 게임의 관점 전환 규칙과 연습 방법을 확인하세요. 조건을 빠르게 읽고 정확하게 판단하는 연습에 도움이 됩니다.",
    skill: "인지 유연성",
    overview:
      "가위바위보는 익숙한 상성 규칙을 바탕으로, 화면에 제시된 관점과 조건을 빠르게 바꿔 읽는 유형입니다. 손을 먼저 고르기보다 ‘누가 이겨야 하는가’를 확인하는 습관이 중요합니다.",
    practiceSteps: [
      "문제를 보기 전, 나와 상대 중 누구의 관점인지 먼저 확인합니다.",
      "이겨야 하는 주체를 짧게 말로 정리한 뒤 손의 상성을 적용합니다.",
      "속도를 높이기 전 조건을 반대로 읽는 실수가 없는지 기록합니다.",
    ],
    faqs: [
      { question: "무엇을 연습하나요?", answer: "관점이나 조건이 바뀌었을 때 기존 반응을 멈추고 규칙을 다시 적용하는 연습입니다." },
      { question: "빨리 누르는 것이 더 중요한가요?", answer: "아닙니다. 조건을 정확히 해석하는 안정성이 먼저이며, 익숙해진 뒤 반응 시간을 줄이는 편이 좋습니다." },
    ],
  },
  "도형 회전하기": {
    image: "rotation.webp",
    description:
      "AI 역량검사 도형 회전하기의 공간 지각 유형과 연습 방법을 안내합니다. 회전·반전 조건을 비교하는 기본 전략을 확인하세요.",
    skill: "공간 지각",
    overview:
      "도형 회전하기는 ‘전’의 글자나 도형을 ‘후’의 목표 모양으로 만드는 회전·반전 순서를 입력하는 게임입니다. 알파벳과 격자 도형을 각 3분 동안 풀며, 입력 중에는 도형이 움직이지 않습니다.",
    practiceSteps: [
      "도형에서 방향을 구분할 수 있는 한두 개의 기준점을 찾습니다.",
      "왼쪽·오른쪽 45° 회전과 좌우·상하 반전을 최대 8단계로 입력합니다. 삭제와 초기화를 포함해 문항당 20회까지 클릭할 수 있습니다.",
      "답안 제출로 순서를 확정합니다. 연습 모드에서는 최종 모양과 가장 짧은 정답 순서를 확인하고 다음 문제로 넘어갑니다.",
    ],
    faqs: [
      { question: "어떤 역량과 관련 있나요?", answer: "도형의 위치와 방향 변화를 머릿속에서 다루는 공간 지각 과제 유형으로 볼 수 있습니다." },
      { question: "전체 모양을 외워야 하나요?", answer: "처음에는 전체를 외우기보다 비대칭 모서리나 빈 공간처럼 구별되는 지점을 기준으로 비교하는 편이 효율적입니다." },
    ],
  },
  "약속 정하기": {
    image: "appointments.webp",
    description:
      "AI 역량검사 약속 정하기의 조건 비교·작업 기억 유형과 연습 방법을 정리했습니다. 여러 정보를 정확히 유지하는 방법을 확인하세요.",
    skill: "작업 기억",
    overview:
      "약속 정하기는 요일·지도 위치·음식 메뉴·버스 번호의 네 라운드로 진행됩니다. 한 사람씩 1초 동안 제시되는 정보를 기억한 뒤 3초 안에 답을 선택하는 작업기억 게임입니다.",
    practiceSteps: [
      "영희·철수·미미의 정보가 차례로 나타납니다. 앞사람의 정보는 사라지므로 필요한 항목을 기억합니다.",
      "요일·위치·메뉴는 세 사람 모두의 공통 선호를 찾습니다. 지도는 4×4 위치를, 메뉴는 음식 그림을 비교합니다.",
      "버스 라운드에서는 아무도 타지 않은 번호를 고릅니다. 앞 라운드와 반대인 조건을 확인하고 3초 안에 클릭합니다.",
    ],
    faqs: [
      { question: "무엇이 어려운 유형인가요?", answer: "정보의 양보다 조건이 여러 개 동시에 제시될 때 필요한 정보를 유지하고 비교하는 점이 핵심입니다." },
      { question: "암기량만 늘리면 되나요?", answer: "단순 암기보다 정보를 범주화하고 질문에 맞는 조건만 꺼내 쓰는 방식이 중요합니다." },
    ],
  },
  "길 만들기": {
    image: "path.webp",
    description:
      "AI 역량검사 길 만들기 게임의 경로 계획 유형과 연습 방법을 안내합니다. 이동 전 경로를 예측하고 수정하는 연습에 활용하세요.",
    skill: "계획 능력",
    overview:
      "길 만들기는 제한된 공간에서 목적지까지 이어지는 경로를 계획하고, 선택의 결과를 미리 예상하는 유형입니다. 바로 움직이기보다 출발점과 목표, 막히는 지점을 먼저 파악하는 과정이 중요합니다.",
    practiceSteps: [
      "출발점과 목적지를 먼저 확인하고 가능한 큰 방향을 정합니다.",
      "한 번의 선택이 이후 경로에 만드는 영향을 미리 살펴봅니다.",
      "실수한 경로는 결과만 보지 말고 처음 계획 단계에서 놓친 조건을 복기합니다.",
    ],
    faqs: [
      { question: "무엇을 중점으로 보나요?", answer: "공간 안의 정보를 바탕으로 순서를 계획하고 선택 결과를 예측하는 과정에 집중하는 유형입니다." },
      { question: "속도와 계획 중 무엇이 우선인가요?", answer: "초기에는 정확한 경로 계획을 우선하고, 규칙이 익숙해진 뒤 불필요한 망설임을 줄이는 편이 좋습니다." },
    ],
  },
  "숫자 누르기": {
    image: "numbers.webp",
    description:
      "AI 역량검사 숫자 누르기의 순서·규칙 처리 유형과 연습 방법을 안내합니다. 빠른 반응과 규칙 준수를 함께 연습하세요.",
    skill: "인지 제어",
    overview:
      "숫자 누르기는 숫자의 순서와 별도 규칙을 동시에 지키며 반응하는 유형입니다. 눈에 보이는 숫자를 성급하게 누르기보다 현재 규칙을 유지하는 능력이 중요합니다.",
    practiceSteps: [
      "시작 전 숫자의 순서와 예외 규칙을 짧게 다시 확인합니다.",
      "다음 숫자만 보지 말고 현재 행동이 규칙에 맞는지 점검합니다.",
      "실수는 속도 부족과 규칙 누락으로 나눠 기록합니다.",
    ],
    faqs: [
      { question: "무엇을 연습하나요?", answer: "빠르게 반응하면서도 현재 규칙과 순서를 유지하고, 불필요한 반응을 줄이는 연습입니다." },
      { question: "무조건 빠르게 눌러야 하나요?", answer: "규칙을 지키지 못한 빠른 입력은 도움이 되지 않으므로 정확한 순서를 먼저 안정시키는 것이 좋습니다." },
    ],
  },
  "도형 순서 기억하기": {
    image: "sequence-memory.webp",
    description:
      "AI 역량검사 도형 순서 기억하기의 작업 기억 유형과 연습 방법을 정리했습니다. 이전 정보와 현재 정보를 비교하는 방법을 확인하세요.",
    skill: "작업 기억",
    overview:
      "도형 순서 기억하기는 앞서 제시된 도형 정보를 잠시 유지한 뒤, 현재 도형과 비교하는 유형입니다. 새 정보가 나올 때마다 기억의 기준을 갱신해야 하므로 집중력과 정보 업데이트가 함께 필요합니다.",
    practiceSteps: [
      "비교해야 하는 이전 시점을 먼저 명확히 정합니다.",
      "현재 도형이 나온 뒤 기억 속 순서를 한 칸씩 갱신합니다.",
      "틀린 문제는 기억한 시점이 맞았는지와 도형 비교가 틀렸는지를 구분합니다.",
    ],
    faqs: [
      { question: "단순 암기 게임인가요?", answer: "이전 정보를 잠시 유지하는 것뿐 아니라 새 정보가 들어올 때마다 비교 기준을 갱신하는 작업 기억 유형입니다." },
      { question: "어떻게 복기하면 좋나요?", answer: "놓친 이유를 기억 시점 오류와 도형 동일성 판단 오류로 나눠 보면 다음 연습 목표를 정하기 쉽습니다." },
    ],
  },
  "고양이 술래잡기": {
    image: "cat-and-mouse.webp",
    description:
      "AI 역량검사 고양이 술래잡기의 위치 기억 유형과 연습 방법을 안내합니다. 공간 정보를 짧게 유지하고 판단하는 연습에 활용하세요.",
    skill: "작업 기억",
    overview:
      "고양이 술래잡기는 잠깐 제시된 위치 정보를 기억한 뒤, 이후 상황과 비교해 판단하는 유형입니다. 개별 위치를 따로 외우기보다 화면을 구역으로 나누어 기억하는 방식이 도움이 됩니다.",
    practiceSteps: [
      "화면을 위·아래 또는 좌·우 구역으로 나눠 위치를 묶어 봅니다.",
      "사라진 뒤에는 전체를 다시 떠올리기보다 질문의 위치부터 확인합니다.",
      "확신이 낮았던 판단과 실제 결과를 함께 복기합니다.",
    ],
    faqs: [
      { question: "무슨 정보를 기억하나요?", answer: "짧게 제시된 위치·공간 정보를 유지했다가 뒤의 판단에 적용하는 유형입니다." },
      { question: "위치를 모두 외워야 하나요?", answer: "처음에는 화면을 몇 개 구역으로 나눠 관계를 기억하면 개별 좌표를 외우는 부담을 줄일 수 있습니다." },
    ],
  },
  "개수 비교": {
    image: "counting.webp",
    description:
      "AI 역량검사 개수 비교의 빠른 수량 판단 유형과 연습 방법을 안내합니다. 짧은 제시 시간에 수량 차이를 판단하는 연습을 시작하세요.",
    skill: "수 감각",
    overview:
      "개수 비교는 제한된 시간 안에 두 집단의 수량 차이를 판단하는 유형입니다. 하나씩 세기보다 전체 분포와 차이를 빠르게 파악하는 직관적 판단이 필요합니다.",
    practiceSteps: [
      "한쪽만 세지 말고 두 영역의 밀도와 분포를 함께 봅니다.",
      "처음 판단을 내린 뒤 불필요하게 다시 세는 습관이 있는지 확인합니다.",
      "근소한 차이에서 흔들렸는지, 제시 시간을 놓쳤는지 구분해 복기합니다.",
    ],
    faqs: [
      { question: "정확히 세어야 하나요?", answer: "유형의 목적상 짧은 시간에 수량 차이를 판단하는 연습이므로, 전체적인 분포를 빠르게 파악하는 접근이 도움이 됩니다." },
      { question: "어떤 역량과 관련 있나요?", answer: "수량을 빠르게 가늠하고 비교하는 수 감각과 주의 집중이 필요한 유형으로 볼 수 있습니다." },
    ],
  },
  "마법약 만들기": {
    image: "potion.webp",
    description:
      "AI 역량검사 마법약 만들기의 규칙 학습·확률 판단 유형과 연습 방법을 정리했습니다. 피드백을 다음 선택에 반영하는 방법을 확인하세요.",
    skill: "학습 능력",
    overview:
      "마법약 만들기는 여러 단서와 결과 피드백을 보며 그 안의 규칙이나 경향을 학습해 다음 선택을 조정하는 유형입니다. 한 번의 결과에 단정하기보다 반복되는 패턴을 관찰하는 태도가 중요합니다.",
    practiceSteps: [
      "처음에는 확신보다 결과와 단서의 관계를 관찰합니다.",
      "새 피드백이 나오면 기존 가설을 유지할지 수정할지 판단합니다.",
      "한 번의 오답보다 선택 근거가 일관됐는지를 중심으로 복기합니다.",
    ],
    faqs: [
      { question: "무엇을 연습하나요?", answer: "결과 피드백에서 규칙이나 경향을 찾아 다음 판단에 반영하는 학습 과정을 연습합니다." },
      { question: "매번 정답을 맞혀야 하나요?", answer: "불확실성이 있는 유형에서는 한 번의 결과보다 누적된 정보로 판단을 개선하는 과정이 더 중요할 수 있습니다." },
    ],
  },
};

export function GameSeoArticle({
  gameTitle,
  content,
}: {
  gameTitle: string;
  content: GameSeoContent;
}) {
  return (
    <article className={`${GAME_CONTENT_WIDTH_CLASS} pb-12 text-[#4e5968]`}>
      <section className="mx-auto mt-12 max-w-[900px]">
        <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#1d1d1f]">
          {gameTitle}에서 익히는 역량
        </h2>
        <p className="mt-4 leading-7">
          이 게임은 <strong className="font-semibold text-[#333d4b]">{content.skill}</strong>과 관련된
          연습 유형입니다. 연습 결과는 실제 채용 검사 결과나 합격 여부를 보장하지 않으며, 게임 규칙과
          화면 구성은 검사·채용사에 따라 달라질 수 있습니다.
        </p>
      </section>

      <section className="mx-auto mt-12 max-w-[900px]">
        <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#1d1d1f]">연습 방법</h2>
        <p className="mt-4 text-[15px] leading-7">{content.overview}</p>
        <ol className="mt-5 list-decimal space-y-3 pl-5 leading-7 marker:font-semibold marker:text-[#3182f6]">
          {content.practiceSteps.map((step) => (
            <li key={step} className="pl-1">{step}</li>
          ))}
        </ol>
      </section>

      <section className="mx-auto mt-12 max-w-[900px]">
        <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#1d1d1f]">자주 묻는 질문</h2>
        <dl className="mt-5 divide-y divide-[#e5e8eb]">
          {content.faqs.map(({ question, answer }) => (
            <div key={question} className="py-5">
              <dt className="font-semibold text-[#333d4b]">Q. {question}</dt>
              <dd className="mt-2 leading-7">A. {answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mx-auto mt-12 max-w-[900px] text-sm leading-6 text-[#6b7684]">
        다른 유형도 함께 확인하려면{" "}
        <Link className="font-semibold text-[#3182f6] hover:underline" href="/ai-역량검사">
          AI 역량검사 전략게임 전체 보기
        </Link>
        로 이동하세요.
      </p>
    </article>
  );
}
