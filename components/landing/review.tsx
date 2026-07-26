import { CheckIcon, PullRequestIcon } from "@/components/icons";
import { Reveal } from "./reveal";
import { Panel, SectionHeading } from "./ui";

const DIFF: { sign: " " | "+" | "-"; text: string }[] = [
  { sign: " ", text: "    static boolean contains(int[] sorted, int target) {" },
  { sign: "-", text: "        for (int i = 0; i < sorted.length; i++) {" },
  { sign: "-", text: "            if (sorted[i] == target) return true;" },
  { sign: "-", text: "        }" },
  { sign: "+", text: "        int low = 0, high = sorted.length - 1;" },
  { sign: "+", text: "        while (low <= high) {" },
  { sign: "+", text: "            int mid = (low + high) >>> 1;" },
  { sign: "+", text: "            if (sorted[mid] == target) return true;" },
  { sign: "+", text: "            if (sorted[mid] < target) low = mid + 1;" },
  { sign: "+", text: "            else high = mid - 1;" },
  { sign: "+", text: "        }" },
  { sign: " ", text: "        return false;" },
  { sign: " ", text: "    }" },
];

const COMMENTS = [
  {
    author: "지현",
    initial: "지",
    tint: "bg-[#8b7bf7]",
    time: "2시간 전",
    body: "정렬된 배열이니까 이분 탐색으로 바꾸면 O(log n)이에요. 시간 초과도 같이 해결될 것 같아요 👀",
    reaction: "👍 3",
  },
  {
    author: "나",
    initial: "나",
    tint: "bg-[#0f8ce8]",
    time: "12분 전",
    body: "맞네요. `>>> 1`로 오버플로우도 피했습니다. 다시 올렸어요 🙏",
  },
];

const CHECKS = [
  "테스트 12개 통과",
  "리뷰 1명 승인",
  "시간복잡도 O(n) → O(log n)",
];

export function Review() {
  return (
    <section
      id="review"
      className="scroll-mt-4 border-t border-white/5 bg-desk-soft px-4 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <SectionHeading
            label="// 코드 리뷰"
            title="풀었다로 끝나지 않게, 리뷰까지"
            description="풀이는 PR로 올라가고, 리뷰는 코드 옆에 남습니다. 왜 그렇게 풀었는지가 함께 기록됩니다."
          />
        </Reveal>

        <div className="mt-12 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <Panel
              title="BinarySearch.java — 변경 사항"
              right={
                <span className="flex items-center gap-1.5 rounded-full bg-[#238636]/20 px-2 py-0.5 font-mono text-[11px] text-[#73c991] ring-1 ring-inset ring-[#238636]/40">
                  <PullRequestIcon className="size-3.5" />
                  PR #42 열림
                </span>
              }
            >
              <div className="thin-scroll overflow-x-auto">
                <div className="min-w-[520px] font-mono text-[12.5px] leading-[1.9]">
                  <div className="bg-[#1b3a5c]/50 px-4 py-1 text-syn-const">
                    @@ -12,9 +12,11 @@ 이분 탐색으로 리팩터링
                  </div>
                  {DIFF.map((row, i) => (
                    <div
                      key={i}
                      className={`flex gap-3 px-4 ${
                        row.sign === "+"
                          ? "bg-diff-add"
                          : row.sign === "-"
                            ? "bg-diff-del"
                            : ""
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-3 shrink-0 select-none ${
                          row.sign === "+"
                            ? "text-[#73c991]"
                            : row.sign === "-"
                              ? "text-[#f47067]"
                              : "text-code-line"
                        }`}
                      >
                        {row.sign.trim() || " "}
                      </span>
                      <span
                        className={`whitespace-pre ${
                          row.sign === " " ? "text-code-dim" : "text-code-fg"
                        }`}
                      >
                        {row.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Panel>
          </Reveal>

          <div className="flex flex-col gap-4">
            <Reveal delay={90}>
              <Panel title="리뷰 대화" bodyClassName="divide-y divide-white/[0.05]">
                {COMMENTS.map((comment) => (
                  <div key={comment.author + comment.time} className="p-4 sm:p-5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex size-6 items-center justify-center rounded-full text-[11px] font-semibold text-white ${comment.tint}`}
                        aria-hidden="true"
                      >
                        {comment.initial}
                      </span>
                      <span className="text-[13px] font-medium text-white/90">
                        {comment.author}
                      </span>
                      <span className="font-mono text-[11px] text-code-faint">
                        {comment.time}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/60">
                      {comment.body}
                    </p>
                    {comment.reaction && (
                      <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11.5px] text-white/60">
                        {comment.reaction}
                      </span>
                    )}
                  </div>
                ))}
              </Panel>
            </Reveal>

            <Reveal delay={160}>
              <Panel title="머지 전 체크">
                <ul className="space-y-3 p-4 sm:p-5">
                  {CHECKS.map((check) => (
                    <li
                      key={check}
                      className="flex items-center gap-2.5 text-[13.5px] text-white/70"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#238636]/20 text-[#73c991]">
                        <CheckIcon className="size-3" />
                      </span>
                      {check}
                    </li>
                  ))}
                </ul>
              </Panel>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
