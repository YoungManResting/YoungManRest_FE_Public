import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { runInThisContext } from "node:vm";
import ts from "typescript";

function load(path) {
  const filename = resolve(path);
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const loaded = { exports: {} };
  runInThisContext(`(function(require,module,exports){${outputText}\n})`, { filename })(
    (specifier) => load(specifier.replace("@/", "") + ".ts"), loaded, loaded.exports);
  return loaded.exports;
}
const e = load("lib/games/rps/rps-reducer.ts");
const f = load("lib/games/rps/rps-question-factory.ts");
const labels = load("lib/games/rps/rps-labels.ts");
const result = load("lib/games/rps/rps-result.ts");
test("혼합 연습에서 한 관점만 경험했다면 다음에는 다른 관점을 제시한다", () => {
  for (let i = 0; i < 20; i++) {
    assert.equal(f.createRpsQuestion(3, 100, ["ME"]).perspective, "OPPONENT");
    assert.equal(f.createRpsQuestion(3, 100, ["OPPONENT"]).perspective, "ME");
    assert.equal(f.createRpsQuestion(1, 100, ["ME"]).perspective, "ME");
    assert.equal(f.createRpsQuestion(2, 100, ["OPPONENT"]).perspective, "OPPONENT");
  }
});
function playing(mode = "real") {
  let state = e.rpsReducer(e.createInitialRpsState(), { type: "SELECT_MODE", mode });
  state = e.rpsReducer(state, { type: "START" });
  state = e.rpsReducer(state, { type: "START_ROUND", question: f.createRpsQuestion(state.rounds[0], 100), now: 100 });
  return e.rpsReducer(state, { type: "REVEAL_QUESTION", questionId: state.question.id, now: 420 });
}
test("두 관점의 모든 조합은 내가 이기는 손을 선택하며 방향키는 공식 매핑이다", () => {
  const beats = { SCISSORS: "PAPER", ROCK: "SCISSORS", PAPER: "ROCK" };
  for (const givenHand of f.HANDS) for (const perspective of ["ME", "OPPONENT"]) {
    const selected = f.getCorrectHand({ givenHand, perspective });
    assert.equal(perspective === "ME" ? beats[selected] : beats[givenHand], perspective === "ME" ? givenHand : selected);
  }
  assert.deepEqual([labels.KEY_TO_HAND.ArrowLeft, labels.KEY_TO_HAND.ArrowDown, labels.KEY_TO_HAND.ArrowRight], f.HANDS);
  assert.equal(labels.KEY_TO_HAND["1"], undefined);
  for (let i = 0; i < 100; i++) {
    assert.equal(f.createRpsQuestion(1, 0).perspective, "ME");
    assert.equal(f.createRpsQuestion(2, 0).perspective, "OPPONENT");
  }
});
test("경계 시각 입력은 집계되지 않고 이전 문항·중복 입력은 무시한다", () => {
  let state = playing();
  const questionId = state.question.id;
  const action = { type: "SUBMIT_ANSWER", questionId, hand: f.getCorrectHand(state.question), now: 1000 };
  assert.equal(e.rpsReducer(state, { ...action, questionId: "old" }), state);
  assert.equal(e.rpsReducer(state, { type: "FINISH_ROUND", now: 40099 }), state);
  const expired = e.rpsReducer(state, { ...action, now: 40100 });
  assert.equal(expired.phase, "ROUND_FINISHED");
  assert.equal(expired.responses.length, 0);
  state = e.rpsReducer(state, action);
  assert.equal(state.responses.length, 1);
  assert.equal(e.rpsReducer(state, action), state);
  assert.equal(e.rpsReducer(state, { type: "START" }), state);
});
test("연습 5초 무응답은 오답 한 건이며 피드백 동안 라운드 시계는 멈춘다", () => {
  let state = playing("practice");
  const questionId = state.question.id;
  assert.equal(e.rpsReducer(state, { type: "SUBMIT_ANSWER", questionId, hand: null, now: 5419 }), state);
  state = e.rpsReducer(state, { type: "SUBMIT_ANSWER", questionId, hand: "ROCK", now: 5420 });
  assert.equal(state.lastResponse.selectedHand, null);
  assert.equal(state.lastResponse.reactionTimeMs, null);
  assert.equal(state.roundEndsAt, null);
  assert.equal(state.pausedRemainingMs, 14680);
  assert.equal(e.rpsReducer(state, { type: "FINISH_ROUND", now: 999999 }), state);
  state = e.rpsReducer(state, { type: "NEXT_QUESTION", questionId, question: f.createRpsQuestion(3, 20000), now: 20000 });
  assert.equal(state.roundEndsAt, 34680);
  assert.equal(e.rpsReducer(state, { type: "REVEAL_QUESTION", questionId, now: 20320 }), state);
});
test("실전은 문항 5초 제한 없이 라운드 40·40·100초로 종료한다", () => {
  let state = playing();
  for (let round = 1; round <= 3; round++) {
    const end = state.roundEndsAt;
    const q = state.question;
    state = e.rpsReducer(state, { type: "SUBMIT_ANSWER", questionId: q.id, hand: f.getCorrectHand(q), now: end - 1 });
    assert.equal(state.lastResponse.isCorrect, true);
    state = e.rpsReducer(state, { type: "FINISH_ROUND", now: end });
    state = e.rpsReducer(state, { type: "NEXT_ROUND", now: end + 900 });
    if (round < 3) {
      state = e.rpsReducer(state, { type: "START_ROUND", question: f.createRpsQuestion(round + 1, end + 4000), now: end + 4000 });
      assert.equal(state.roundEndsAt, end + 4000 + e.ROUND_DURATION_MS[round + 1]);
      state = e.rpsReducer(state, { type: "REVEAL_QUESTION", questionId: state.question.id, now: end + 4320 });
    }
  }
  assert.equal(state.phase, "RESULT");
  const summary = result.createRpsResult({ mode: state.mode, rounds: state.rounds, responses: state.responses, durationMs: state.finishedAt - state.startedAt });
  assert.equal(summary.correctCount, 3);
  assert.equal(summary.detail.byRound.reduce((sum, row) => sum + row.total, 0), 3);
});

test("늦게 도착한 피드백 닫기는 다른 문항의 답변을 건너뛰지 않는다", () => {
  let state = playing("practice");
  const firstId = state.question.id;
  const answer = { type: "SUBMIT_ANSWER", questionId: firstId, hand: f.getCorrectHand(state.question), now: 1000 };
  assert.equal(e.rpsReducer(state, { ...answer, now: 419 }), state);
  state = e.rpsReducer(state, answer);
  const next = { type: "NEXT_QUESTION", questionId: firstId, question: f.createRpsQuestion(3, 2000), now: 2000 };
  assert.equal(e.rpsReducer(state, { ...next, question: f.createRpsQuestion(2, 2000) }), state);
  state = e.rpsReducer(state, next);
  state = e.rpsReducer(state, { type: "REVEAL_QUESTION", questionId: state.question.id, now: 2320 });
  state = e.rpsReducer(state, { type: "SUBMIT_ANSWER", questionId: state.question.id, hand: f.getCorrectHand(state.question), now: 2500 });
  assert.equal(e.rpsReducer(state, { ...next, now: 2600 }), state);
  assert.equal(state.responses.length, 2);
});
test("연습은 혼합 관점의 20초 단일 구간이며 추가 라운드 없이 종료한다", () => {
  let s = playing("practice");
  assert.deepEqual(s.rounds, [3]);
  assert.equal(s.roundEndsAt, 20100);
  assert.equal(e.rpsRoundDuration("real", 1), 40000);
  assert.equal(e.rpsRoundDuration("real", 3), 100000);
  assert.equal(e.rpsReducer(s, { type: "FINISH_ROUND", now: 20099 }), s);
  s = e.rpsReducer(s, { type: "FINISH_ROUND", now: 20100 });
  assert.equal(s.phase, "ROUND_FINISHED");
  s = e.rpsReducer(s, { type: "NEXT_ROUND", now: 21000 });
  assert.equal(s.phase, "RESULT");
  assert.equal(e.rpsReducer(s, { type: "RESET" }).mode, "practice");
});
