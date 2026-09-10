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
const e = load("lib/games/cat-chase/cat-chase-engine.ts");
test("연습의 세 배치도 기억 부하가 증가하며 실전 배치는 유지한다", () => {
  const questions = [0, 1, 2].map((i) => e.createCatQuestion(i, "practice"));
  assert.deepEqual(questions.map((q) => q.mice.length), [4, 10, 18]);
  assert.deepEqual([0, 1, 2, 19].map((i) => e.createCatQuestion(i).mice.length), [4, 4, 5, 18]);
  for (const q of questions) {
    assert.equal(new Set(q.cats).size, q.mice.length);
    assert.ok(q.cats.includes(q.targets.red) && q.cats.includes(q.targets.blue));
    assert.notEqual(q.targets.red, q.targets.blue);
  }
});
function start(mode = "real") {
  let s = e.catChaseReducer(e.createInitialCatState(), { type: "SELECT_MODE", mode });
  s = e.catChaseReducer(s, { type: "START" });
  return e.catChaseReducer(s, { type: "START_ROUND", question: e.createCatQuestion(0), now: 100 });
}
function tick(s) { return e.catChaseReducer(s, { type: "TICK", questionId: s.question.id, phase: s.phase, color: s.color, now: s.deadline }); }
function next(s) { return e.catChaseReducer(s, { type: "CONTINUE", questionId: s.question.id, color: s.color, question: e.createCatQuestion(s.question.index + 1), now: (s.answerStartedAt ?? 0) + 4000 }); }
function answer(s, overrides = {}) { return e.catChaseReducer(s, { type: "ANSWER", questionId: s.question.id, color: s.color, selected: s.question.mice.includes(s.question.targets[s.color]), confidence: 4, now: s.deadline - 1, ...overrides }); }
test("6×6 격자에서 같은 수의 생쥐·고양이와 서로 다른 두 목표를 생성한다", () => {
  const outcomes = new Set();
  for (let run = 0; run < 100; run++) {
    let previous = 0;
    for (let index = 0; index < 20; index++) {
      const q = e.createCatQuestion(index);
      assert.equal(q.cats.length, q.mice.length);
      assert.equal(new Set(q.cats).size, q.cats.length);
      assert.equal(new Set(q.mice).size, q.mice.length);
      assert.ok([...q.cats, ...q.mice].every((i) => i >= 0 && i < 36));
      assert.notEqual(q.targets.red, q.targets.blue);
      assert.ok(Object.values(q.targets).every((i) => q.cats.includes(i)));
      assert.ok(q.mice.length >= previous && q.mice.length >= 4 && q.mice.length <= 18);
      previous = q.mice.length;
      outcomes.add([q.mice.includes(q.targets.red), q.mice.includes(q.targets.blue)].join());
    }
  }
  assert.equal(outcomes.size, 4);
});
test("생쥐·고양이 제시 후 두 판단에서 동일한 배치를 사용하고 중복/지연 입력은 무시한다", () => {
  let s = start();
  assert.equal(answer(s), s);
  assert.equal(s.deadline, 100 + e.MEMORY_MS);
  s = tick(s);
  assert.equal(s.phase, "CATS");
  const q = s.question;
  s = tick(s);
  assert.equal(s.phase, "ANSWERING");
  assert.equal(answer(s, { questionId: "old" }), s);
  assert.equal(answer(s, { color: "blue" }), s);
  s = answer(s);
  assert.equal(s.trials.length, 1);
  assert.equal(answer(s), s);
  s = next(s);
  assert.equal(s.color, "blue");
  assert.equal(s.question, q);
  assert.equal(answer(s, { color: "red" }), s);
  s = answer(s);
  assert.equal(s.trials.length, 2);
  assert.ok(s.trials.every((t) => t.isCorrect));
  s = next(s);
  assert.equal(s.question.index, 1);
  assert.equal(s.phase, "MICE");
});
test("마감 시각의 입력은 시간 초과 한 번으로 기록하고 20문항 40판단을 완료한다", () => {
  let s = start();
  while (s.phase !== "COMPLETE") {
    if (s.phase === "MICE" || s.phase === "CATS") s = tick(s);
    else if (s.phase === "ANSWERING") {
      s = answer(s, { now: s.deadline });
      assert.equal(s.trials.at(-1).selected, null);
      assert.equal(s.trials.at(-1).confidence, null);
      assert.equal(tick(s), s);
    } else s = next(s);
  }
  assert.equal(s.trials.length, 40);
  const r = e.createCatResult({ mode: "real", trials: s.trials, durationMs: 200000 });
  assert.equal(r.detail.timeoutCount, 40);
  assert.equal(r.totalCount, 40);
  assert.equal(r.detail.confidenceAccuracyGap, null);
  assert.equal(r.detail.byColor[0].total, 20);
  assert.equal(r.detail.byColor[1].total, 20);
  assert.equal(e.catChaseReducer(s, { type: "SHOW_RESULT" }).phase, "RESULT");
  assert.equal(e.catChaseReducer(s, { type: "RESET" }).trials.length, 0);
});
test("확신도 집계는 무응답을 제외하고 표본이 충분할 때만 정확도 차이를 제공한다", () => {
  const trial = answer(tick(tick(start()))).trials[0];
  const trials = [trial, trial, { ...trial, confidence: 1 }, { ...trial, confidence: 2, isCorrect: false }];
  const r = e.createCatResult({ mode: "practice", trials, durationMs: 1000 });
  assert.equal(r.detail.confident.accuracy, 100);
  assert.equal(r.detail.uncertain.accuracy, 50);
  assert.equal(r.detail.confidenceAccuracyGap, 50);
});
test("연습은 세 문항의 빨강·파랑 여섯 판단 후 종료하며 실전은 20문항을 유지한다", () => {
  assert.equal(e.catQuestionCount("practice"), 3);
  assert.equal(e.catQuestionCount("real"), 20);
  let s = start("practice");
  for (let index = 0; index < 3; index++) {
    assert.equal(s.phase, "MICE");
    assert.equal(s.question.index, index);
    s = tick(tick(s));
    s = next(answer(s));
    assert.equal(s.phase, "ANSWERING");
    assert.equal(s.color, "blue");
    s = next(answer(s));
  }
  assert.equal(s.phase, "COMPLETE");
  assert.equal(next(s), s);
  const result = e.createCatResult({ mode: s.mode, trials: s.trials, durationMs: 30000 });
  assert.equal(result.totalCount, 6);
  assert.deepEqual(result.detail.byColor.map((stat) => stat.total), [3, 3]);
  assert.equal(e.catChaseReducer(s, { type: "RESET" }).mode, "practice");
});
