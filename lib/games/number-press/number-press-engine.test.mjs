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
const e = load("lib/games/number-press/number-press-engine.ts");
function playing(round = 1, mode = "real") {
  let state = { ...e.createInitialNumberPressState(), round, mode };
  state = e.numberPressReducer(state, { type: "START" });
  state = e.numberPressReducer(state, { type: "START_ROUND", board: e.createNumberBoard(round), now: 100 });
  return state;
}
test("고정 3×3·무작위 3×3과 두 번 클릭 2개·건너뛰기 1개 생성", () => {
  for (let i = 0; i < 1000; i++) {
    assert.deepEqual(e.createNumberBoard(1).cells, e.NUMBERS);
    const b = e.createNumberBoard(2);
    assert.deepEqual([...b.cells].sort((a, c) => a - c), e.NUMBERS);
    assert.equal(b.double.length, 2);
    assert.equal(b.skip.length, 1);
    assert.equal(new Set([...b.double, ...b.skip]).size, 3);
    assert.equal(b.sequence.length, 10);
    for (const n of e.NUMBERS) assert.equal(b.sequence.filter((v) => v === n).length, b.skip.includes(n) ? 0 : b.double.includes(n) ? 2 : 1);
    assert.deepEqual([...b.sequence].sort((a, c) => a - c), b.sequence);
  }
});
test("준비 단계 클릭은 실패하고 지연된 신호·중복 입력은 무시한다", () => {
  let s = playing();
  const boardId = s.board.id;
  s = e.numberPressReducer(s, { type: "PRESS", boardId, number: s.board.target, now: 101 });
  assert.equal(s.trials[0].reason, "early");
  assert.equal(s.trials[0].reactionTimeMs, null);
  assert.equal(e.numberPressReducer(s, { type: "SIGNAL", boardId, now: 3000 }), s);
  assert.equal(e.numberPressReducer(s, { type: "PRESS", boardId, number: 1, now: 3001 }), s);
  s = e.numberPressReducer(s, { type: "NEXT_BOARD", boardId, board: e.createNumberBoard(1), now: 3000 });
  assert.equal(e.numberPressReducer(s, { type: "SIGNAL", boardId, now: 6000 }), s);
});
test("활성 신호가 실제 공개된 때부터 R1 반응 시간을 측정한다", () => {
  let s = playing();
  const boardId = s.board.id;
  s = e.numberPressReducer(s, { type: "SIGNAL", boardId, now: 4000 });
  s = e.numberPressReducer(s, { type: "PRESS", boardId, number: s.board.target, now: 4300 });
  assert.equal(s.trials[0].isCorrect, true);
  assert.equal(s.trials[0].reactionTimeMs, 300);
});
test("R2는 순서대로 완수해야 한 문항 성공이고 스킵·두 번째 클릭 누락은 즉시 실패", () => {
  for (const failure of [null, "skip", "double"]) {
    let s = playing(2);
    const boardId = s.board.id;
    s = e.numberPressReducer(s, { type: "SIGNAL", boardId, now: 3000 });
    if (failure === "skip") s = e.numberPressReducer(s, { type: "PRESS", boardId, number: s.board.skip[0], now: 3100 });
    else {
      const sequence = [...s.board.sequence];
      for (let i = 0; i < sequence.length; i++) {
        const number = failure === "double" && i > 0 && sequence[i] === sequence[i - 1] ? sequence[i] === 9 ? 1 : sequence[i] + 1 : sequence[i];
        s = e.numberPressReducer(s, { type: "PRESS", boardId, number, now: 3100 + i * 100 });
        if (s.phase === "FEEDBACK") break;
      }
    }
    assert.equal(s.trials.length, 1);
    assert.equal(s.trials[0].isCorrect, failure === null);
    assert.equal(s.trials[0].reactionTimeMs, null);
  }
});
test("60초·120초 경계 입력과 다음 보드 경합은 라운드를 종료하며 집계가 일치한다", () => {
  let s = playing();
  const boardId = s.board.id;
  assert.equal(e.numberPressReducer(s, { type: "FINISH_ROUND", now: 60099 }), s);
  s = e.numberPressReducer(s, { type: "PRESS", boardId, number: 1, now: 60100 });
  assert.equal(s.phase, "ROUND_END");
  assert.equal(s.trials.length, 0);
  s = e.numberPressReducer(s, { type: "NEXT_ROUND", now: 62000 });
  assert.equal(s.round, 2);
  s = e.numberPressReducer(s, { type: "START_ROUND", board: e.createNumberBoard(2), now: 65000 });
  assert.equal(s.roundEndsAt, 185000);
  s = e.numberPressReducer(s, { type: "FINISH_ROUND", now: 185000 });
  s = e.numberPressReducer(s, { type: "NEXT_ROUND", now: 186000 });
  assert.equal(s.phase, "RESULT");
  const r = e.createNumberPressResult({ mode: "real", trials: [
    { round: 1, isCorrect: true, reactionTimeMs: 300, completionTimeMs: null, reason: null },
    { round: 2, isCorrect: true, reactionTimeMs: null, completionTimeMs: 5000, reason: null },
    { round: 1, isCorrect: false, reactionTimeMs: null, completionTimeMs: null, reason: "early" },
  ], durationMs: 180000 });
  assert.equal(r.averageReactionTimeMs, 300);
  assert.equal(r.detail.round2CompletionTimeMs, 5000);
  assert.equal(r.detail.earlyCount, 1);
  assert.equal(r.detail.byRound.reduce((sum, row) => sum + row.total, 0), r.totalCount);
});
test("연습도 두 라운드를 모두 경험하며 실전 제한시간은 유지한다", () => {
  let s = playing(1, "practice");
  assert.equal(s.roundEndsAt, 30100);
  assert.equal(e.numberRoundDuration("real", 1), 60000);
  assert.equal(e.numberRoundDuration("real", 2), 120000);
  assert.equal(e.numberPressReducer(s, { type: "FINISH_ROUND", now: 30099 }), s);
  s = e.numberPressReducer(s, { type: "FINISH_ROUND", now: 30100 });
  assert.equal(s.phase, "ROUND_END");
  s = e.numberPressReducer(s, { type: "NEXT_ROUND", now: 31000 });
  assert.equal(s.phase, "ROUND_INTRO");
  assert.equal(s.round, 2);
  s = e.numberPressReducer(s, { type: "START_ROUND", board: e.createNumberBoard(2), now: 32000 });
  assert.equal(s.roundEndsAt, 62000);
  s = e.numberPressReducer(s, { type: "SIGNAL", boardId: s.board.id, now: s.signalAt });
  for (const number of s.board.sequence) s = e.numberPressReducer(s, { type: "PRESS", boardId: s.board.id, number, now: 35000 });
  assert.equal(s.trials.at(-1).isCorrect, true);
  assert.equal(s.roundEndsAt, null);
  assert.equal(e.numberPressReducer(s, { type: "FINISH_ROUND", now: 100000 }), s);
  s = e.numberPressReducer(s, { type: "NEXT_BOARD", boardId: s.board.id, board: e.createNumberBoard(2), now: 100000 });
  assert.equal(s.roundEndsAt, 127000);
  s = e.numberPressReducer(s, { type: "FINISH_ROUND", now: 127000 });
  s = e.numberPressReducer(s, { type: "NEXT_ROUND", now: 127100 });
  assert.equal(s.phase, "RESULT");
  assert.equal(e.numberPressReducer(s, { type: "RESET" }).mode, "practice");
});
