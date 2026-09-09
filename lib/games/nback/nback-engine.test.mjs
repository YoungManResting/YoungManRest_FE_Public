import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { runInThisContext } from "node:vm";
import ts from "typescript";
function load(path) {
  const filename = resolve(path);
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const loaded = { exports: {} };
  runInThisContext(`(function(require,module,exports){${outputText}\n})`, { filename })((specifier) => load(specifier.replace("@/", "") + ".ts"), loaded, loaded.exports);
  return loaded.exports;
}
const e = load("lib/games/nback/nback-engine.ts");
function playing(round = 1) {
  let s = { ...e.createInitialNbackState(), round, mode: "real" };
  s = e.nbackReducer(s, { type: "START" });
  return e.nbackReducer(s, { type: "START_ROUND", sequence: e.createNbackSequence(round), runId: "run", now: 100 });
}
function tick(s) { return e.nbackReducer(s, { type: "TICK", runId: s.runId, index: s.index, now: s.deadline }); }
test("2-back·2/3-back 비교와 스페이스는 다른 도형에 대한 명시적 응답이다", () => {
  assert.equal(e.expectedAnswer(["CIRCLE", "DIAMOND", "CIRCLE"], 2, 1), "left");
  assert.equal(e.expectedAnswer(["CIRCLE", "DIAMOND", "BLOCKS", "CIRCLE"], 3, 2), "right");
  assert.equal(e.expectedAnswer(["CIRCLE", "DIAMOND", "BLOCKS", "BLOCKS"], 3, 2), "space");
  assert.equal(e.KEY_TO_ANSWER[" "], "space");
});
test("출제는 23+24 문항이며 두 기준과 동시에 같은 모호한 문항이 없다", () => {
  for (let i = 0; i < 1000; i++) for (const round of [1, 2]) {
    const s = e.createNbackSequence(round);
    assert.equal(s.length, e.TRIAL_COUNTS[round] + e.PRIME_COUNTS[round]);
    assert.ok(s.every((shape) => e.SHAPES.includes(shape)));
    for (let j = 0; j < e.PRIME_COUNTS[round]; j++) assert.equal(e.expectedAnswer(s, j, round), null);
    if (round === 2) for (let j = 3; j < s.length; j++) assert.ok(!(s[j] === s[j - 2] && s[j] === s[j - 3]));
  }
});
test("기억 구간·이전 문항·중복 응답은 무시하며 응답 후에도 3초 주기를 유지한다", () => {
  let s = playing();
  const action = { type: "ANSWER", runId: "run", index: 0, answer: "left", now: 500 };
  assert.equal(e.nbackReducer(s, action), s);
  s = tick(tick(s));
  assert.equal(s.phase, "ANSWERING");
  assert.equal(e.nbackReducer(s, { ...action, index: s.index, answer: "left", now: s.stimulusStartedAt - 1 }), s);
  assert.equal(e.nbackReducer(s, { ...action, index: s.index, answer: "right" }), s);
  assert.equal(e.nbackReducer(s, { ...action, index: s.index, runId: "old" }), s);
  const deadline = s.deadline;
  s = e.nbackReducer(s, { ...action, index: s.index, answer: e.expectedAnswer(s.sequence, s.index, 1), now: deadline - 1 });
  assert.equal(s.trials.length, 1);
  assert.equal(s.deadline, deadline);
  assert.equal(e.nbackReducer(s, { ...action, index: s.index, now: deadline - 1 }), s);
  assert.equal(e.nbackReducer(s, { type: "TICK", runId: "run", index: s.index, now: deadline - 1 }), s);
  s = tick(s);
  assert.equal(s.index, 3);
  assert.equal(e.nbackReducer(s, { type: "TICK", runId: "run", index: 2, now: 999999 }), s);
});
test("47문항 전체를 채점하고 경계 입력은 시간 초과 한 건으로 집계한다", () => {
  let s = playing();
  for (const round of [1, 2]) {
    while (s.phase !== "ROUND_END") {
      if (s.phase === "ANSWERING") {
        s = e.nbackReducer(s, { type: "ANSWER", runId: s.runId, index: s.index, answer: "space", now: s.deadline });
        assert.equal(s.trials.at(-1).selected, null);
      }
      s = tick(s);
    }
    s = e.nbackReducer(s, { type: "NEXT_ROUND", now: round * 90000 });
    if (round === 1) s = e.nbackReducer(s, { type: "START_ROUND", sequence: e.createNbackSequence(2), runId: "run2", now: 90000 });
  }
  assert.equal(s.phase, "RESULT");
  assert.equal(s.trials.length, 47);
  const r = e.createNbackResult({ mode: "real", trials: s.trials, durationMs: 180000 });
  assert.equal(r.detail.timeoutCount, 47);
  assert.equal(r.correctCount, 0);
  assert.equal(r.detail.byRound.reduce((sum, row) => sum + row.total, 0), 47);
  assert.equal(r.detail.byAnswer.reduce((sum, row) => sum + row.total, 0), 47);
  assert.equal(e.nbackReducer(s, { type: "RESET" }).trials.length, 0);
});
test("연습은 3개 기억 후 5문항을 비교하고 피드백 중에는 다음 도형을 공개하지 않는다", () => {
  let s = e.nbackReducer(e.createInitialNbackState(), { type: "START" });
  assert.equal(s.round, 2);
  assert.equal(e.nbackReducer(s, { type: "START_ROUND", sequence: e.createNbackSequence(2), runId: "run", now: 100 }), s);
  const sequence = e.createNbackSequence(2, "practice");
  assert.equal(sequence.length, 8);
  s = e.nbackReducer(s, { type: "START_ROUND", sequence, runId: "run", now: 100 });
  s = tick(tick(tick(s)));
  for (let i = 0; i < 5; i++) {
    assert.equal(s.phase, "ANSWERING");
    assert.equal(s.index, i + 3);
    s = tick(s);
    assert.equal(s.phase, "FEEDBACK");
    assert.equal(s.trials.length, i + 1);
    assert.equal(e.nbackReducer(s, { type: "TICK", runId: "run", index: s.index, now: s.deadline - 1 }), s);
    assert.equal(e.nbackReducer(s, { type: "CLOSE_FEEDBACK", runId: "old", index: s.index, now: s.deadline }), s);
    const previousIndex = s.index;
    s = i % 2 === 0 ? tick(s) : e.nbackReducer(s, { type: "CLOSE_FEEDBACK", runId: "run", index: s.index, now: s.deadline - 5000 });
    assert.equal(e.nbackReducer(s, { type: "CLOSE_FEEDBACK", runId: "run", index: previousIndex, now: 999999 }), s);
  }
  assert.equal(s.phase, "ROUND_END");
  s = e.nbackReducer(s, { type: "NEXT_ROUND", now: 100000 });
  assert.equal(s.phase, "RESULT");
  const result = e.createNbackResult({ mode: s.mode, trials: s.trials, durationMs: 99900 });
  assert.equal(result.totalCount, 5);
  assert.equal(result.detail.timeoutCount, 5);
});
