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
const e = load("lib/games/count-compare/count-compare-engine.ts");
test("연습 네 문항에 넓은·중간·좁은 차이와 높은 밀도를 포함한다", () => {
  for (let run = 0; run < 100; run++) {
    const questions = Array.from({ length: 4 }, (_, i) => e.createCountQuestion(i, "practice"));
    assert.ok(questions[0].difference >= 5);
    assert.ok(questions[1].difference >= 3 && questions[1].difference <= 4);
    assert.ok(questions.slice(2).every((q) => q.difference <= 2));
    assert.ok(questions[3].left.positions.length >= 39);
    for (const q of questions) assert.equal(q.answer, q.left.positions.length > q.right.positions.length ? q.left.word : q.right.word);
  }
});
function start(mode = "real") {
  const initial = e.countCompareReducer(e.createInitialCountState(), { type: "SELECT_MODE", mode });
  const s = e.countCompareReducer(initial, { type: "START" });
  return e.countCompareReducer(s, { type: "START_ROUND", question: e.createCountQuestion(0), now: 100 });
}
function tick(s) { return e.countCompareReducer(s, { type: "TICK", questionId: s.question.id, phase: s.phase, now: s.deadline }); }
function answer(s, overrides = {}) { return e.countCompareReducer(s, { type: "ANSWER", questionId: s.question.id, word: s.question.answer, now: s.deadline - 1, ...overrides }); }
test("모든 문항은 16~45개의 서로 다른 수량, 정확한 정답과 독립적인 선택지 순서를 가진다", () => {
  const permutations = new Set();
  for (let run = 0; run < 100; run++) for (let i = 0; i < 46; i++) {
    const q = e.createCountQuestion(i);
    const l = q.left.positions.length, r = q.right.positions.length;
    assert.ok(l >= 16 && l <= 45 && r >= 16 && r <= 45);
    assert.notEqual(l, r);
    assert.equal(q.difference, Math.abs(l - r));
    assert.equal(q.answer, l > r ? q.left.word : q.right.word);
    assert.deepEqual([...q.options].sort(), [q.left.word, q.right.word].sort());
    permutations.add(`${q.answer === q.left.word}:${q.options[0] === q.answer}`);
    if (i === 45) assert.ok(q.difference <= 4 && Math.min(l, r) >= 39);
  }
  assert.equal(permutations.size, 4);
});
test("단어들은 논리 화면 경계 내에 있고 최대 글자 크기를 포함해 서로 겹치지 않는다", () => {
  for (let run = 0; run < 100; run++) {
    const positions = e.createWordPositions(45);
    for (const p of positions) {
      assert.ok(p.x - p.size >= 0 && p.x + p.size <= 480);
      assert.ok(p.y - p.size / 2 >= 0 && p.y + p.size / 2 <= 380);
      for (const other of positions) if (other !== p) assert.ok(Math.abs(p.x - other.x) >= p.size + other.size || Math.abs(p.y - other.y) >= (p.size + other.size) / 2);
    }
  }
});
test("1초 제시 중 입력은 차단하고 3초 응답은 실제 공개 시각부터 계산한다", () => {
  let s = start();
  assert.equal(s.deadline, 1100);
  assert.equal(answer(s), s);
  assert.equal(e.countCompareReducer(s, { type: "TICK", questionId: s.question.id, phase: s.phase, now: 1099 }), s);
  s = e.countCompareReducer(s, { type: "TICK", questionId: s.question.id, phase: s.phase, now: 1250 });
  assert.equal(s.phase, "ANSWERING");
  assert.equal(s.deadline, 4250);
  assert.equal(answer(s, { questionId: "old" }), s);
  assert.equal(answer(s, { word: "없는 단어" }), s);
  const q = s.question;
  s = answer(s, { now: 1750 });
  assert.equal(s.trials[0].reactionTimeMs, 500);
  assert.equal(s.trials[0].isCorrect, true);
  assert.equal(answer(s), s);
  s = e.countCompareReducer(s, { type: "NEXT_QUESTION", questionId: q.id, question: e.createCountQuestion(1), now: 2000 });
  assert.equal(e.countCompareReducer(s, { type: "TICK", questionId: q.id, phase: "SHOWING", now: 999999 }), s);
});
test("46문항의 마감 시각 입력은 무응답으로 한 번씩 집계되고 결과·재시작이 정상 동작한다", () => {
  let s = start();
  while (s.phase !== "COMPLETE") {
    if (s.phase === "SHOWING") s = tick(s);
    else if (s.phase === "ANSWERING") {
      s = answer(s, { now: s.deadline });
      assert.equal(s.trials.at(-1).selected, null);
      assert.equal(tick(s), s);
    } else s = e.countCompareReducer(s, { type: "NEXT_QUESTION", questionId: s.question.id, question: e.createCountQuestion(s.question.index + 1), now: s.answerStartedAt + 4000 });
  }
  assert.equal(s.trials.length, 46);
  const r = e.createCountResult({ mode: "real", trials: s.trials, durationMs: 200000 });
  assert.equal(r.detail.timeoutCount, 46);
  assert.deepEqual(r.detail.byHalf.map((half) => half.total), [23, 23]);
  assert.equal(Object.values(r.detail.byDifference).reduce((sum, stat) => sum + stat.total, 0), 46);
  assert.equal(e.countCompareReducer(s, { type: "SHOW_RESULT" }).phase, "RESULT");
  assert.equal(e.countCompareReducer(s, { type: "RESET" }).trials.length, 0);
});
test("공식 연습 분량인 네 문항 후 종료하고 전반·후반을 두 문항씩 집계한다", () => {
  assert.equal(e.countQuestionCount("practice"), 4);
  assert.equal(e.countQuestionCount("real"), 46);
  let s = start("practice");
  for (let index = 0; index < 4; index++) {
    assert.equal(s.phase, "SHOWING");
    assert.equal(s.question.index, index);
    s = answer(tick(s));
    s = e.countCompareReducer(s, { type: "NEXT_QUESTION", questionId: s.question.id, question: e.createCountQuestion(index + 1), now: s.answerStartedAt + 4000 });
  }
  assert.equal(s.phase, "COMPLETE");
  assert.equal(tick(s), s);
  const result = e.createCountResult({ mode: s.mode, trials: s.trials, durationMs: 20000 });
  assert.equal(result.totalCount, 4);
  assert.deepEqual(result.detail.byHalf.map((stat) => stat.total), [2, 2]);
  assert.equal(e.countCompareReducer(s, { type: "RESET" }).mode, "practice");
});
