/* Syntax-highlighted "source files" used inside the fake editor. */

function Row({
  n,
  children,
}: {
  n: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start">
      <span
        aria-hidden="true"
        className="w-10 shrink-0 select-none pr-4 text-right font-mono text-[12.5px] leading-[1.95] text-code-line"
      >
        {n}
      </span>
      <div className="min-w-0 flex-1 whitespace-pre-wrap break-words leading-[1.95]">
        {children}
      </div>
    </div>
  );
}

const C = ({ children }: { children: React.ReactNode }) => (
  <span className="text-syn-comment">{children}</span>
);
const K = ({ children }: { children: React.ReactNode }) => (
  <span className="text-syn-key">{children}</span>
);
const S = ({ children }: { children: React.ReactNode }) => (
  <span className="text-syn-str">{children}</span>
);
const F = ({ children }: { children: React.ReactNode }) => (
  <span className="text-syn-fn">{children}</span>
);
const V = ({ children }: { children: React.ReactNode }) => (
  <span className="text-syn-var">{children}</span>
);
const T = ({ children }: { children: React.ReactNode }) => (
  <span className="text-syn-type">{children}</span>
);
const P = ({ children }: { children: React.ReactNode }) => (
  <span className="text-syn-punct">{children}</span>
);

/* ------------------------------------------------------------------ */
/* 쉬었음.ts — the hero copy, written as a source file                  */
/* ------------------------------------------------------------------ */

export function CodeIntro() {
  return (
    <div className="font-mono text-[13px] text-code-fg sm:text-[13.5px]">
      <Row n={1}>
        <C>{"/**"}</C>
      </Row>
      <Row n={2}>
        <C> * </C>
        <h1 className="inline text-[26px] font-semibold leading-tight tracking-tight text-[#8fd18a] sm:text-[34px] lg:text-[40px]">
          쉬었음<span className="text-[#5f9e5a]">.com</span>
        </h1>
      </Row>
      <Row n={3}>
        <C> * </C>
        <p className="inline font-sans text-[15px] text-syn-comment sm:text-[17px]">
          개발자 취준생을 위한 알고리즘 스터디 스페이스
        </p>
      </Row>
      <Row n={4}>
        <C> * </C>
        <span className="font-sans text-[14px] text-syn-comment/80 sm:text-[15px]">
          이력서의 공백을, 함께 준비한 기록으로.
        </span>
      </Row>
      <Row n={5}>
        <C>{" */"}</C>
      </Row>
      <Row n={6} />
      <Row n={7}>
        <K>import</K>
        <P> {"{ "}</P>
        <F>createStudy</F>
        <P>{" }"} </P>
        <K>from</K> <S>&quot;@/쉬었음&quot;</S>
        <P>;</P>
      </Row>
      <Row n={8} />
      <Row n={9}>
        <K>export</K> <K>const</K> <T>우리스터디</T> <P>=</P> <F>createStudy</F>
        <P>({"{"}</P>
      </Row>
      <Row n={10}>
        {"  "}
        <V>goal</V>
        <P>:</P> <S>&quot;매일 한 문제, 매주 한 번의 회고&quot;</S>
        <P>,</P>
      </Row>
      <Row n={11}>
        {"  "}
        <V>members</V>
        <P>: [</P>
        <S>&quot;나&quot;</S>
        <P>, </P>
        <S>&quot;너&quot;</S>
        <P>, </P>
        <S>&quot;우리 넷&quot;</S>
        <P>],</P>
      </Row>
      <Row n={12}>
        {"  "}
        <V>days</V>
        <P>: [</P>
        <S>&quot;월&quot;</S>
        <P>, </P>
        <S>&quot;수&quot;</S>
        <P>, </P>
        <S>&quot;금&quot;</S>
        <P>], </P>
        <V>at</V>
        <P>: </P>
        <S>&quot;21:00&quot;</S>
        <P>,</P>
      </Row>
      <Row n={13}>
        {"  "}
        <V>review</V>
        <P>:</P> <S>&quot;PR 기반 코드 리뷰&quot;</S>
        <P>,</P>
      </Row>
      <Row n={14}>
        <P>{"});"}</P>
      </Row>
      <Row n={15} />
      <Row n={16}>
        <K>await</K> <T>우리스터디</T>
        <P>.</P>
        <F>start</F>
        <P>();</P> <C>{"// 쉬었음, 이제 시작했음."}</C>
        <span className="caret ml-0.5 align-middle" aria-hidden="true" />
      </Row>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 일정.tsx                                                            */
/* ------------------------------------------------------------------ */

export function CodeSchedule() {
  return (
    <div className="font-mono text-[13px] text-code-fg sm:text-[13.5px]">
      <Row n={1}>
        <C>{"// 스터디 일정은 컴포넌트처럼 조립합니다."}</C>
      </Row>
      <Row n={2}>
        <K>export</K> <K>function</K> <F>주간일정</F>
        <P>() {"{"}</P>
      </Row>
      <Row n={3}>
        {"  "}
        <K>return</K> <P>(</P>
      </Row>
      <Row n={4}>
        {"    "}
        <P>&lt;</P>
        <T>Week</T> <V>onJoin</V>
        <P>={"{"}</P>
        <F>출석체크</F>
        <P>{"}"}&gt;</P>
      </Row>
      <Row n={5}>
        {"      "}
        <P>&lt;</P>
        <T>Day</T> <V>요일</V>
        <P>=</P>
        <S>&quot;월&quot;</S> <V>문제</V>
        <P>=</P>
        <S>&quot;이분 탐색 3문제&quot;</S> <P>/&gt;</P>
      </Row>
      <Row n={6}>
        {"      "}
        <P>&lt;</P>
        <T>Day</T> <V>요일</V>
        <P>=</P>
        <S>&quot;수&quot;</S> <V>문제</V>
        <P>=</P>
        <S>&quot;DP 2문제&quot;</S> <P>/&gt;</P>
      </Row>
      <Row n={7}>
        {"      "}
        <P>&lt;</P>
        <T>Day</T> <V>요일</V>
        <P>=</P>
        <S>&quot;금&quot;</S> <V>회고</V>
        <P>=</P>
        <S>&quot;주간 회고 · 모의 면접&quot;</S> <P>/&gt;</P>
      </Row>
      <Row n={8}>
        {"    "}
        <P>&lt;/</P>
        <T>Week</T>
        <P>&gt;</P>
      </Row>
      <Row n={9}>
        {"  "}
        <P>);</P>
      </Row>
      <Row n={10}>
        <P>{"}"}</P>
      </Row>
      <Row n={11} />
      <Row n={12}>
        <C>{"// 캘린더 · 출석 체크 · 리마인더가 자동으로 따라옵니다."}</C>
      </Row>
      <Row n={13}>
        <C>{"// 아무도 \"오늘 스터디 있었나요?\" 묻지 않게."}</C>
        <span className="caret ml-0.5 align-middle" aria-hidden="true" />
      </Row>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* README.md                                                           */
/* ------------------------------------------------------------------ */

export function CodeReadme() {
  return (
    <div className="font-mono text-[13px] text-code-fg sm:text-[13.5px]">
      <Row n={1}>
        <span className="text-syn-key"># 쉬었음.com</span>
      </Row>
      <Row n={2} />
      <Row n={3}>
        <span className="text-syn-str">
          &gt; 혼자 풀면 3일, 같이 풀면 3개월.
        </span>
      </Row>
      <Row n={4} />
      <Row n={5}>
        <span className="text-syn-key">## 이렇게 씁니다</span>
      </Row>
      <Row n={6} />
      <Row n={7}>
        <span className="text-syn-num">1.</span> 스터디를 만들고 링크로 초대합니다
      </Row>
      <Row n={8}>
        <span className="text-syn-num">2.</span> 매일 문제를 풀고 PR을 올립니다
      </Row>
      <Row n={9}>
        <span className="text-syn-num">3.</span> 서로 리뷰하고 주말에 회고합니다
      </Row>
      <Row n={10} />
      <Row n={11}>
        <span className="text-syn-punct">- [</span>
        <span className="text-[#73c991]">x</span>
        <span className="text-syn-punct">]</span> 오늘의 문제 3개
      </Row>
      <Row n={12}>
        <span className="text-syn-punct">- [</span>
        <span className="text-[#73c991]">x</span>
        <span className="text-syn-punct">]</span> 코드 리뷰 2건
      </Row>
      <Row n={13}>
        <span className="text-syn-punct">- [ ]</span> 주간 회고 작성
        <span className="caret ml-0.5 align-middle" aria-hidden="true" />
      </Row>
    </div>
  );
}
