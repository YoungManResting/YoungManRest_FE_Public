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
function seededRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function useRandom(t, random) {
  const original = Math.random;
  Math.random = random;
  t.after(() => { Math.random = original; });
}
function assertSequence(sequence, round, mode) {
  assert.equal(sequence.length, e.PRIME_COUNTS[round] + e.nbackTrialCount(mode, round));
  assert.deepEqual(new Set(sequence), new Set(e.SHAPES));
  if (round === 2) for (let i = 3; i < sequence.length; i++) {
    assert.ok(!(sequence[i] === sequence[i - 2] && sequence[i] === sequence[i - 3]));
  }
  if (mode === "practice") {
    const answers = sequence.slice(e.PRIME_COUNTS[round]).map((_, i) => e.expectedAnswer(sequence, i + e.PRIME_COUNTS[round], round));
    assert.deepEqual(new Set(answers), new Set(round === 1 ? ["left", "space"] : ["left", "right", "space"]));
  }
}
test("모든 도형과 연습 정답 유형을 포함하며 회차별 순서와 빈도는 달라진다", (t) => {
  useRandom(t, seededRandom(20260910));
  for (const round of [1, 2]) for (const mode of ["practice", "real"]) {
    const sequences = new Set();
    const frequencies = new Set();
    for (let i = 0; i < 500; i++) {
      const sequence = e.createNbackSequence(round, mode);
      assertSequence(sequence, round, mode);
      sequences.add(sequence.join(","));
      frequencies.add(e.SHAPES.map((shape) => sequence.filter((value) => value === shape).length).join(","));
    }
    assert.ok(sequences.size > 100);
    assert.ok(frequencies.size > 5);
  }
});
test("난수가 한 값에 고정되어도 유한한 추첨으로 유효한 라운드를 생성한다", (t) => {
  useRandom(t, Math.random);
  for (const value of [0, 0.5, 0.999999]) {
    let calls = 0;
    Math.random = () => { calls++; return value; };
    for (const round of [1, 2]) for (const mode of ["practice", "real"]) {
      assertSequence(e.createNbackSequence(round, mode), round, mode);
    }
    assert.ok(calls < 10000);
  }
});
test("기존 추첨 대비 긴 반복과 편중을 줄이면서 짧은 반복은 유지한다", (t) => {
  const random = seededRandom(71823);
  useRandom(t, random);
  function original(round) {
    const sequence = [];
    while (sequence.length < e.PRIME_COUNTS[round] + e.TRIAL_COUNTS[round]) {
      const i = sequence.length;
      const candidates = e.SHAPES.filter((shape) => !(round === 2 && i >= 3 && shape === sequence[i - 2] && shape === sequence[i - 3]));
      sequence.push(candidates[Math.floor(random() * candidates.length)]);
    }
    return sequence;
  }
  function measure(generate, round) {
    const stats = { longRepeat: 0, cycle: 0, shapeSkew: 0, answerSkew: 0, shortRepeat: 0 };
    for (let trial = 0; trial < 2000; trial++) {
      const sequence = generate(round);
      const symbols = sequence.map((shape) => e.SHAPES.indexOf(shape)).join("");
      if (/(.)\1{3}/.test(symbols)) stats.longRepeat++;
      if (/(..)(?:\1){2}|(...)(?:\2){2}/.test(symbols)) stats.cycle++;
      if (/(.)\1/.test(symbols)) stats.shortRepeat++;
      if (e.SHAPES.some((shape) => sequence.filter((value) => value === shape).length > sequence.length * 0.5)) stats.shapeSkew++;
      const answers = sequence.slice(e.PRIME_COUNTS[round]).map((_, i) => e.expectedAnswer(sequence, i + e.PRIME_COUNTS[round], round));
      if (["left", "right", "space"].some((answer) => answers.filter((value) => value === answer).length > answers.length * 0.7)) stats.answerSkew++;
    }
    return stats;
  }
  for (const round of [1, 2]) {
    const before = measure(original, round);
    const after = measure(e.createNbackSequence, round);
    t.diagnostic(JSON.stringify({ round, runs: 2000, before, after }));
    if (round === 1) assert.ok(after.longRepeat < before.longRepeat * 0.5);
    else assert.equal(after.longRepeat, 0);
    for (const metric of ["cycle", "shapeSkew", "answerSkew"]) assert.ok(after[metric] < before[metric] * 0.6, metric);
    assert.ok(after.shortRepeat > 1000);
  }
});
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
