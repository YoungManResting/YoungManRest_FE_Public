import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { runInThisContext } from "node:vm";
import ts from "typescript";

function load(relativePath) {
  const filename = resolve(relativePath);
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const loaded = { exports: {} };
  runInThisContext(`(function(require, module, exports) {${outputText}\n})`, { filename })(
    (specifier) => load(specifier.replace("@/", "") + ".ts"), loaded, loaded.exports,
  );
  return loaded.exports;
}
const e = load("lib/games/rotation/rotation-engine.ts");
const orientations = Array.from({ length: 16 }, (_, i) => ({ turns: i % 8, mirrored: i >= 8 }));
function playing(mode = "practice") {
  let state = e.rotationReducer(e.createInitialRotationState(), { type: "SELECT_MODE", mode });
  state = e.rotationReducer(state, { type: "START" });
  return e.rotationReducer(state, { type: "START_ROUND", question: e.createRotationQuestion(1, 100), now: 100 });
}
function point(value, [x, y]) {
  const angle = value.turns * Math.PI / 4;
  x *= value.mirrored ? -1 : 1;
  return [Math.cos(angle) * x - Math.sin(angle) * y, Math.sin(angle) * x + Math.cos(angle) * y];
}
test("16개 방향의 회전·반전은 독립 좌표 변환과 일치한다", () => {
  for (const value of orientations) for (const operation of e.OPERATIONS) {
    const [x, y] = point(value, [3, 7]);
    const c = Math.SQRT1_2;
    const expected = operation === "LEFT" ? [c * (x + y), c * (-x + y)]
      : operation === "RIGHT" ? [c * (x - y), c * (x + y)]
        : operation === "HORIZONTAL" ? [-x, y] : [x, -y];
    const actual = point(e.applyOperation(value, operation), [3, 7]);
    actual.forEach((n, i) => assert.ok(Math.abs(n - expected[i]) < 1e-10));
  }
});
test("모든 시작·목표 조합의 최단 답안은 8칸 이내이며 다른 동치 답안도 정답이다", () => {
  for (const before of orientations) for (const target of orientations) {
    const question = { before, target };
    const steps = e.shortestSolution(question);
    assert.ok(steps.length <= e.STEP_LIMIT);
    assert.ok(e.orientationsMatch(e.applySequence(before, steps), target));
    assert.ok(e.orientationsMatch(e.applySequence(before, [...steps, "LEFT", "RIGHT"]), target));
  }
  let state = playing();
  for (const operation of [...e.shortestSolution(state.question), "LEFT", "RIGHT"]) state = e.rotationReducer(state, { type: "OPERATE", operation, now: 200 });
  state = e.rotationReducer(state, { type: "SUBMIT", now: 300 });
  assert.equal(state.trials[0].isCorrect, true);
});
test("8칸 제한, 삭제·초기화 비용, 20회 소진 후 제출", () => {
  let state = playing();
  for (let i = 0; i < 8; i++) state = e.rotationReducer(state, { type: "OPERATE", operation: "RIGHT", now: 200 });
  assert.equal(e.rotationReducer(state, { type: "OPERATE", operation: "LEFT", now: 200 }), state);
  state = e.rotationReducer(state, { type: "UNDO", now: 200 });
  assert.equal(state.clicks, 9);
  assert.equal(state.steps.length, 7);
  state = e.rotationReducer(state, { type: "CLEAR", now: 200 });
  assert.equal(state.clicks, 10);
  assert.equal(state.steps.length, 0);
  for (let i = 0; i < 5; i++) {
    state = e.rotationReducer(state, { type: "OPERATE", operation: "LEFT", now: 200 });
    state = e.rotationReducer(state, { type: "UNDO", now: 200 });
  }
  assert.equal(state.clicks, 20);
  assert.equal(e.rotationReducer(state, { type: "OPERATE", operation: "LEFT", now: 200 }), state);
  state = e.rotationReducer(state, { type: "SUBMIT", now: 300 });
  assert.equal(state.phase, "FEEDBACK");
  assert.equal(state.trials[0].isCorrect, false);
});
test("연습 해설은 시간을 멈추고 다음 문항은 클릭과 입력을 초기화한다", () => {
  let state = playing();
  state = e.rotationReducer(state, { type: "SUBMIT", now: 1100 });
  assert.equal(state.roundEndsAt, null);
  assert.equal(state.pausedRemainingMs, 179000);
  assert.equal(e.rotationReducer(state, { type: "SUBMIT", now: 1200 }), state);
  state = e.rotationReducer(state, { type: "NEXT_QUESTION", question: e.createRotationQuestion(1, 10000, 1), now: 10000 });
  assert.equal(state.roundEndsAt, 189000);
  assert.equal(state.clicks, 0);
  assert.deepEqual(state.steps, []);
});
test("실전은 문항마다 타이머를 리셋하지 않고 경계 시각의 입력은 시간 초과 처리한다", () => {
  let state = playing("real");
  state = e.rotationReducer(state, { type: "SUBMIT", now: 1100 });
  assert.equal(state.roundEndsAt, 180100);
  state = e.rotationReducer(state, { type: "NEXT_QUESTION", question: e.createRotationQuestion(1, 2000, 1), now: 2000 });
  assert.equal(state.roundEndsAt, 180100);
  state = e.rotationReducer(state, { type: "OPERATE", operation: "LEFT", now: 180100 });
  assert.equal(state.phase, "ROUND_END");
  assert.equal(state.trials.at(-1).timedOut, true);
  assert.equal(e.rotationReducer(state, { type: "EXPIRE", now: 200000 }), state);
  state = e.rotationReducer(state, { type: "NEXT_ROUND", now: 200000 });
  assert.equal(state.round, 2);
  const question = e.createRotationQuestion(2, 200100);
  assert.equal(question.shape.kind, "tiles");
  state = e.rotationReducer(state, { type: "START_ROUND", question, now: 200100 });
  state = e.rotationReducer(state, { type: "EXPIRE", now: 380100 });
  state = e.rotationReducer(state, { type: "NEXT_ROUND", now: 380200 });
  assert.equal(state.phase, "RESULT");
  const result = e.createRotationResult({ mode: state.mode, trials: state.trials, durationMs: 380100 });
  assert.equal(result.totalCount, 3);
  assert.equal(result.detail.timeoutCount, 2);
  assert.equal(result.detail.byRound.length, 2);
});
test("출제 격자는 회전·반전에 대칭이 없어 같은 모양의 오답이 발생하지 않는다", () => {
  const original = Math.random;
  try {
    for (let i = 0; i < 4; i++) {
      Math.random = () => (i + .1) / 4;
      const question = e.createRotationQuestion(2, 100);
      const points = question.shape.cells.map((cell) => [cell % 4 - 1.5, Math.floor(cell / 4) - 1.5]);
      const signatures = orientations.map((value) => points.map((p) => point(value, p).map((n) => n.toFixed(6)).join(",")).sort().join(";"));
      assert.equal(new Set(signatures).size, 16);
    }
  } finally { Math.random = original; }
});
