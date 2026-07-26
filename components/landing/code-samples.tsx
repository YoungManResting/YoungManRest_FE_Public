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
/* Study.java — the hero copy, written as a source file                */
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
        <K>import</K> <T>java.util.List</T>
        <P>;</P>
      </Row>
      <Row n={8} />
      <Row n={9}>
        <K>public</K> <K>class</K> <T>Study</T> <P>{"{"}</P>
      </Row>
      <Row n={10} />
      <Row n={11}>
        {"    "}
        <K>public</K> <K>static</K> <K>void</K> <F>main</F>
        <P>(</P>
        <T>String</T>
        <P>[] </P>
        <V>args</V>
        <P>) {"{"}</P>
      </Row>
      <Row n={12}>
        {"        "}
        <T>Study</T> <V>우리스터디</V> <P>=</P> <T>Study</T>
        <P>.</P>
        <F>builder</F>
        <P>()</P>
      </Row>
      <Row n={13}>
        {"                "}
        <P>.</P>
        <F>goal</F>
        <P>(</P>
        <S>&quot;매일 한 문제, 매주 한 번의 회고&quot;</S>
        <P>)</P>
      </Row>
      <Row n={14}>
        {"                "}
        <P>.</P>
        <F>members</F>
        <P>(</P>
        <T>List</T>
        <P>.</P>
        <F>of</F>
        <P>(</P>
        <S>&quot;나&quot;</S>
        <P>, </P>
        <S>&quot;너&quot;</S>
        <P>, </P>
        <S>&quot;우리 넷&quot;</S>
        <P>))</P>
      </Row>
      <Row n={15}>
        {"                "}
        <P>.</P>
        <F>meetAt</F>
        <P>(</P>
        <T>List</T>
        <P>.</P>
        <F>of</F>
        <P>(</P>
        <S>&quot;월&quot;</S>
        <P>, </P>
        <S>&quot;수&quot;</S>
        <P>, </P>
        <S>&quot;금&quot;</S>
        <P>), </P>
        <S>&quot;21:00&quot;</S>
        <P>)</P>
      </Row>
      <Row n={16}>
        {"                "}
        <P>.</P>
        <F>review</F>
        <P>(</P>
        <T>Review</T>
        <P>.</P>
        <V>PULL_REQUEST</V>
        <P>)</P>
      </Row>
      <Row n={17}>
        {"                "}
        <P>.</P>
        <F>build</F>
        <P>();</P>
      </Row>
      <Row n={18} />
      <Row n={19}>
        {"        "}
        <V>우리스터디</V>
        <P>.</P>
        <F>start</F>
        <P>();</P> <C>{"// 쉬었음, 이제 시작했음."}</C>
        <span className="caret ml-0.5 align-middle" aria-hidden="true" />
      </Row>
      <Row n={20}>
        {"    "}
        <P>{"}"}</P>
      </Row>
      <Row n={21}>
        <P>{"}"}</P>
      </Row>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* schedule.py                                                         */
/* ------------------------------------------------------------------ */

export function CodeSchedule() {
  return (
    <div className="font-mono text-[13px] text-code-fg sm:text-[13.5px]">
      <Row n={1}>
        <S>{'"""주간 일정 — 요일과 문제만 정해두면 나머지는 자동입니다."""'}</S>
      </Row>
      <Row n={2} />
      <Row n={3}>
        <V>WEEK</V> <P>= {"{"}</P>
      </Row>
      <Row n={4}>
        {"    "}
        <S>&quot;월&quot;</S>
        <P>: </P>
        <S>&quot;이분 탐색 3문제&quot;</S>
        <P>,</P>
      </Row>
      <Row n={5}>
        {"    "}
        <S>&quot;수&quot;</S>
        <P>: </P>
        <S>&quot;DP 2문제&quot;</S>
        <P>,</P>
      </Row>
      <Row n={6}>
        {"    "}
        <S>&quot;금&quot;</S>
        <P>: </P>
        <S>&quot;주간 회고 · 모의 면접&quot;</S>
        <P>,</P>
      </Row>
      <Row n={7}>
        <P>{"}"}</P>
      </Row>
      <Row n={8} />
      <Row n={9} />
      <Row n={10}>
        <K>def</K> <F>weekly</F>
        <P>(</P>
        <V>at</V>
        <P>: </P>
        <T>str</T> <P>= </P>
        <S>&quot;21:00&quot;</S>
        <P>) -&gt; </P>
        <T>list</T>
        <P>[</P>
        <T>str</T>
        <P>]:</P>
      </Row>
      <Row n={11}>
        {"    "}
        <K>return</K> <P>[</P>
        <S>f&quot;{"{day}"} {"{at}"} · {"{task}"}&quot;</S> <K>for</K> <V>day</V>
        <P>, </P>
        <V>task</V> <K>in</K> <V>WEEK</V>
        <P>.</P>
        <F>items</F>
        <P>()]</P>
      </Row>
      <Row n={12} />
      <Row n={13} />
      <Row n={14}>
        <K>if</K> <V>__name__</V> <P>== </P>
        <S>&quot;__main__&quot;</S>
        <P>:</P>
      </Row>
      <Row n={15}>
        {"    "}
        <K>for</K> <V>일정</V> <K>in</K> <F>weekly</F>
        <P>():</P>
      </Row>
      <Row n={16}>
        {"        "}
        <F>print</F>
        <P>(</P>
        <V>일정</V>
        <P>)</P>
      </Row>
      <Row n={17} />
      <Row n={18}>
        <C>{"# 캘린더 · 출석 체크 · 리마인더가 자동으로 따라옵니다."}</C>
      </Row>
      <Row n={19}>
        <C>{'# 아무도 "오늘 스터디 있었나요?" 묻지 않게.'}</C>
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
