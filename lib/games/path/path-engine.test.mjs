import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { runInThisContext } from "node:vm";
import ts from "typescript";

// 기존 TypeScript 의존성으로 순수 엔진만 로드한다. 브라우저·서버 요청은 실행하지 않는다.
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
const engine = load("lib/games/path/path-engine.ts");
const { createPathPuzzle, routesMatch, traceRoute, pathReducer, createInitialPathState,
  QUESTION_DURATION_MS, QUESTION_COUNT, CLICK_LIMIT, createPathResult } = engine;

function playing() {
  const ready = pathReducer(createInitialPathState(), { type: "START" });
  return pathReducer(ready, { type: "START_ROUND", puzzle: createPathPuzzle(), now: 100 });
}

function hasSolutionWith(puzzle, count, fences = {}, start = 0) {
  if (count === 0) return routesMatch(puzzle, fences);
  for (let cell = start; cell <= 25 - count; cell += 1) {
    for (const fence of ["slash", "backslash"]) {
      if (hasSolutionWith(puzzle, count - 1, { ...fences, [cell]: fence }, cell + 1)) return true;
    }
  }
  return false;
}

test("모든 출제 배치와 회전은 풀 수 있으며, 더 적은 울타리로는 풀 수 없다", () => {
  const originalRandom = Math.random;
  try {
    for (let template = 0; template < 5; template += 1) {
      for (let turn = 0; turn < 4; turn += 1) {
        Math.random = () => turn / 4;
        const puzzle = createPathPuzzle(template + 5);
        assert.equal(routesMatch(puzzle, puzzle.solution), true);
        for (let count = 0; count < puzzle.fenceCount; count += 1) {
          assert.equal(hasSolutionWith(puzzle, count), false, `template ${template}, turn ${turn}, fences ${count}`);
        }
      }
    }
  } finally { Math.random = originalRandom; }
});

test("첫 문제도 위치가 바뀌며 울타리 하나로 두 경로를 연결한다", () => {
  const puzzle = createPathPuzzle();
  const [[cell, fence]] = Object.entries(puzzle.solution);
  assert.equal(puzzle.fenceCount, 1);
  assert.equal(routesMatch(puzzle, {}), false);
  assert.equal(routesMatch(puzzle, puzzle.solution), true);
  assert.equal(routesMatch(puzzle, { [cell]: fence === "slash" ? "backslash" : "slash" }), false);
});

test("행·열 변형으로 다양한 배치를 만들고 최소 울타리 수를 보존한다", () => {
  const original = Math.random;
  let seed = 892;
  Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  try {
    const variants = new Set();
    for (let i = 0; i < 500; i++) {
      const puzzle = createPathPuzzle(i);
      variants.add(JSON.stringify({ pairs: puzzle.pairs, solution: puzzle.solution }));
      assert.ok(routesMatch(puzzle, puzzle.solution));
      for (let count = 0; count < puzzle.fenceCount; count++) assert.equal(hasSolutionWith(puzzle, count), false);
    }
    assert.ok(variants.size > 100);
  } finally { Math.random = original; }
});

test("울타리는 모든 입사 방향을 90도 반사한다", () => {
  const slash = { top: "left", right: "bottom", bottom: "right", left: "top" };
  const backslash = { top: "right", right: "top", bottom: "left", left: "bottom" };
  for (const side of Object.keys(slash)) {
    assert.deepEqual(traceRoute({ side, offset: 2 }, { 12: "slash" }).exit, { side: slash[side], offset: 2 });
    assert.deepEqual(traceRoute({ side, offset: 2 }, { 12: "backslash" }).exit, { side: backslash[side], offset: 2 });
  }
});

test("설치·변경·삭제는 각 1클릭이며, 소진 후에도 제출할 수 있다", () => {
  let state = playing();
  for (const fence of ["slash", "backslash", "backslash"]) {
    state = pathReducer(state, { type: "SET_FENCE", cell: 20, fence, now: 101 });
  }
  assert.deepEqual(state.fences, {});
  assert.equal(state.clicks, 3);
  while (state.clicks < CLICK_LIMIT) {
    state = pathReducer(state, { type: "SET_FENCE", cell: 20, fence: "slash", now: 102 });
  }
  assert.equal(pathReducer(state, { type: "SET_FENCE", cell: 1, fence: "slash", now: 103 }), state);
  assert.equal(pathReducer(state, { type: "SUBMIT", now: 104 }).phase, "FEEDBACK");
});

test("시간 초과·제출 경합은 한 번만 채점하고 늦은 입력을 받지 않는다", () => {
  const state = playing();
  const now = 100 + QUESTION_DURATION_MS;
  const expired = pathReducer(state, { type: "EXPIRE", now });
  assert.equal(expired.trials.length, 1);
  assert.equal(expired.trials[0].timedOut, true);
  assert.equal(expired.roundEndsAt, null);
  assert.equal(pathReducer(expired, { type: "SUBMIT", now }), expired);
  assert.equal(pathReducer(state, { type: "SET_FENCE", cell: 20, fence: "slash", now }).trials[0].isCorrect, false);
  assert.equal(pathReducer(state, { type: "EXPIRE", now: now - 1 }), state);
});

test("10문항 종료·결과 계산·재시작", () => {
  let state = playing();
  let now = 101;
  for (let index = 0; index < QUESTION_COUNT; index += 1) {
    for (const [cell, fence] of Object.entries(state.puzzle.solution)) {
      state = pathReducer(state, { type: "SET_FENCE", cell: Number(cell), fence, now: now++ });
    }
    state = pathReducer(state, { type: "SUBMIT", now: now++ });
    assert.equal(state.trials.length, index + 1);
    state = pathReducer(state, { type: "NEXT_QUESTION", puzzle: createPathPuzzle(index + 1), now: now++ });
  }
  assert.equal(state.phase, "RESULT");
  assert.equal(state.roundEndsAt, null);
  const result = createPathResult({ mode: state.mode, trials: state.trials, durationMs: now - 100 });
  assert.equal(result.correctCount, QUESTION_COUNT);
  assert.equal(result.accuracy, 100);
  assert.deepEqual(pathReducer(state, { type: "RESET" }), createInitialPathState());
});
