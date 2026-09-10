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
const e = load("lib/games/potion/potion-engine.ts");
function seeded(seed) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
function start(mode = "real") {
  const initial = e.potionReducer(e.createInitialPotionState(), { type: "SELECT_MODE", mode });
  const s = e.potionReducer(initial, { type: "START" });
  return e.potionReducer(s, { type: "START_ROUND", runId: "run", setup: e.createPotionSetup(seeded(42), mode), now: 100 });
}
function answer(s, overrides = {}) { return e.potionReducer(s, { type: "ANSWER", runId: s.runId, index: s.index, color: s.setup.questions[s.index].dominant, now: s.deadline - 1, ...overrides }); }
function next(s) { return e.potionReducer(s, { type: "NEXT_QUESTION", runId: s.runId, index: s.index, now: s.answerStartedAt + 4000 }); }
test("같은 난수 seed는 같은 100문항·14조합·예외·반전·카드 배치를 재현한다", () => {
  assert.deepEqual(e.createPotionSetup(seeded(72)), e.createPotionSetup(seeded(72)));
  for (let seed = 0; seed < 100; seed++) {
    const setup = e.createPotionSetup(seeded(seed));
    assert.equal(setup.questions.length, 100);
    assert.equal(setup.rules.length, 14);
    assert.equal(setup.rules.filter((r) => r.dominant === "blue").length, 7);
    assert.equal(setup.rules.filter((r) => r.flipAt !== null).length, 3);
    assert.equal(setup.questions.filter((q) => q.firstSeen).length, 14);
    for (const rule of setup.rules) {
      const appearances = setup.questions.filter((q) => q.mask === rule.mask);
      assert.ok(appearances.length === 7 || appearances.length === 8);
      if (rule.flipAt !== null) {
        assert.ok(appearances.filter((q) => !q.reversed).length >= 4);
        assert.ok(appearances.filter((q) => q.reversed).length >= 2);
      }
      for (const q of appearances) {
        assert.ok(q.mask >= 1 && q.mask <= 14);
        assert.deepEqual([...q.herbOrder].sort(), [0, 1, 2, 3]);
        assert.equal(q.dominant === rule.dominant, !q.reversed);
      }
    }
  }
});
test("동일 조합에 예외 결과가 생기며, 색 확률은 개별 재료가 아닌 전체 조합에 배정된다", () => {
  const setup = e.createPotionSetup(seeded(42));
  assert.ok(setup.questions.some((q) => q.outcome !== q.dominant));
  assert.ok(setup.questions.some((q) => q.outcome === q.dominant));
  assert.ok(setup.rules.every((rule) => rule.probability > 0.5 && rule.probability < 1));
});
test("연습은 조합을 재관찰하는 10문항이며 실전 출제표를 잘못 주입할 수 없다", () => {
  assert.equal(e.potionQuestionCount("practice"), 10);
  assert.equal(e.potionQuestionCount("real"), 100);
  assert.deepEqual(e.createPotionSetup(seeded(42), "practice"), e.createPotionSetup(seeded(42), "practice"));
  for (const mode of ["practice", "real"]) {
    let initial = e.potionReducer(e.createInitialPotionState(), { type: "SELECT_MODE", mode });
    initial = e.potionReducer(initial, { type: "START" });
    assert.equal(e.potionReducer(initial, { type: "START_ROUND", runId: "run", setup: e.createPotionSetup(seeded(42), mode === "practice" ? "real" : "practice"), now: 100 }), initial);
  }
  let s = start("practice");
  assert.equal(s.setup.questions.length, 10);
  assert.equal(new Set(s.setup.questions.map((q) => q.mask)).size, 3);
  for (const mask of new Set(s.setup.questions.map((q) => q.mask))) {
    assert.ok(s.setup.questions.filter((q) => q.mask === mask).length >= 3);
  }
  assert.ok(s.setup.questions.every((q) => !q.reversed));
  for (let i = 0; i < 10; i++) {
    assert.equal(s.phase, "ANSWERING");
    assert.equal(s.index, i);
    s = next(answer(s));
  }
  assert.equal(s.phase, "COMPLETE");
  assert.equal(s.trials.length, 10);
  assert.equal(next(s), s);
  const result = e.createPotionResult({ mode: "practice", trials: s.trials, durationMs: 40000 });
  assert.equal(result.totalCount, 10);
  assert.equal(result.detail.byExposure.first.total, 3);
  assert.equal(result.detail.byExposure.repeated.total, 7);
  assert.deepEqual(result.detail.byHalf.map((stat) => stat.total), [5, 5]);
  assert.equal(e.potionReducer(s, { type: "RESET" }).mode, "practice");
});
test("3초 경계 입력은 시간 초과이고 결과를 공개하지 않으며 이전·중복 입력을 무시한다", () => {
  let s = start();
  assert.equal(s.deadline, 3100);
  assert.equal(answer(s, { runId: "old" }), s);
  assert.equal(answer(s, { index: 1 }), s);
  assert.equal(answer(s, { now: 99 }), s);
  s = answer(s, { now: s.deadline });
  assert.equal(s.trials.length, 1);
  assert.equal(s.trials[0].actualOutcome, null);
  assert.equal(s.trials[0].selected, null);
  assert.equal(s.trials[0].optimalChoice, false);
  assert.equal(answer(s), s);
  s = next(s);
  assert.equal(e.potionReducer(s, { type: "TICK", runId: "run", index: 0, now: 999999 }), s);
  const deadline = s.deadline;
  s = e.potionReducer(s, { type: "TICK", runId: "run", index: 1, now: deadline });
  assert.equal(s.trials.length, 2);
  assert.equal(s.trials[1].timedOut, true);
});
test("100번 우세 색 선택의 성공률과 최적 선택률은 다르고 과거 판정은 반전 후에도 유지된다", () => {
  let s = start();
  let firstTrial;
  while (s.phase !== "COMPLETE") {
    s = answer(s);
    firstTrial ??= s.trials[0];
    assert.equal(s.trials[0], firstTrial);
    s = next(s);
  }
  assert.equal(s.trials.length, 100);
  const result = e.createPotionResult({ mode: "real", trials: s.trials, durationMs: 400000 });
  assert.equal(result.detail.optimal.accuracy, 100);
  assert.ok(result.accuracy < 100 && result.accuracy > 50);
  assert.equal(result.detail.answeredCount, 100);
  assert.equal(result.detail.timeoutCount, 0);
  assert.deepEqual(result.detail.byHalf.map((stat) => stat.total), [50, 50]);
  assert.equal(result.detail.byCombination.reduce((sum, stat) => sum + stat.total, 0), 100);
  assert.ok(result.detail.reversalAdaptation.every((stat) => stat.exposuresToFirstOptimal === 1));
  assert.equal(e.potionReducer(s, { type: "SHOW_RESULT" }).phase, "RESULT");
  assert.equal(e.potionReducer(s, { type: "RESET" }).setup, null);
});
