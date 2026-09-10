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
const e = load("lib/games/appointment/appointment-engine.ts");
test("연습은 네 유형에서 3개·4개 기억과 여섯 버스 보기를 경험한다", () => {
  for (let run = 0; run < 100; run++) {
    for (const round of e.ROUNDS) {
      const q = e.createAppointmentQuestion(round, 0, "practice");
      if (round === "bus") {
        assert.equal(q.options.length, 6);
        assert.ok(q.people.every((person) => !person.picks.includes(q.answer)));
      } else {
        assert.equal(q.memoryLoad, round === "weekday" ? 3 : 4);
        assert.deepEqual(q.people[0].picks.filter((value) => q.people.every((p) => p.picks.includes(value))), [q.answer]);
      }
    }
  }
});
test("버스는 사람별 두 번호를 제시하고 아무도 타지 않은 보기만 유일 정답이다", () => {
  for (let i = 0; i < 1000; i++) {
    const q = e.createAppointmentQuestion("bus", i % 10);
    const used = new Set(q.people.flatMap((person) => person.picks));
    assert.deepEqual(q.options.filter((value) => !used.has(value)), [q.answer]);
    const expectedOptionCount = i % 10 < 5 ? 5 : 6;
    assert.equal(q.options.length, expectedOptionCount);
    assert.equal(new Set(q.options).size, expectedOptionCount);
    for (const person of q.people) {
      assert.equal(person.picks.length, 2);
      assert.ok(person.picks.every((value) => /^[1-9]\d{0,2}$/.test(value)));
    }
  }
});
function playing(mode = "real") {
  let state = e.appointmentReducer(e.createInitialAppointmentState(), { type: "SELECT_MODE", mode });
  state = e.appointmentReducer(state, { type: "START" });
  return e.appointmentReducer(state, { type: "START_ROUND", question: e.createAppointmentQuestion("weekday", 0), now: 100 });
}
test("요일·위치·메뉴의 교집합은 항상 하나이고 6번째부터 기억 부하가 증가한다", () => {
  for (const round of e.ROUNDS.slice(0, 3)) for (let i = 0; i < 500; i++) {
    const q = e.createAppointmentQuestion(round, i % 10);
    const intersection = q.people[0].picks.filter((value) => q.people.every((person) => person.picks.includes(value)));
    assert.deepEqual(intersection, [q.answer]);
    assert.ok(q.options.includes(q.answer));
    assert.equal(new Set(q.options).size, q.options.length);
    q.people.forEach((person) => {
      assert.equal(person.picks.length, i % 10 < 5 ? 3 : 4);
      assert.equal(new Set(person.picks).size, person.picks.length);
    });
    assert.equal(q.options.length, round === "weekday" ? 7 : round === "place" ? 16 : 8);
  }
});
test("각 사람은 1초씩 제시되고 세 번째 사람이 사라진 뒤 3초 동안 답한다", () => {
  let state = playing();
  const questionId = state.question.id;
  assert.equal(state.personIndex, 0);
  for (const [now, personIndex] of [[1099, 0], [1100, 1], [2100, 2], [3099, 2]]) {
    state = e.appointmentReducer(state, { type: "TICK", questionId, now });
    assert.equal(state.personIndex, personIndex);
    assert.equal(state.phase, "MEMORIZE");
  }
  state = e.appointmentReducer(state, { type: "TICK", questionId, now: 3100 });
  assert.equal(state.phase, "ANSWERING");
  assert.equal(state.deadline, 6100);
  state = e.appointmentReducer(state, { type: "ANSWER", questionId, option: state.question.answer, now: 6099 });
  assert.equal(state.trials[0].isCorrect, true);
  assert.equal(state.trials[0].reactionTimeMs, 2999);
});
test("지연된 타이머는 실제 시각으로 보정하고 마감과 동시에 누른 답은 시간 초과다", () => {
  let state = playing();
  const questionId = state.question.id;
  const timedOut = e.appointmentReducer(state, { type: "TICK", questionId, now: 99999 });
  assert.equal(timedOut.phase, "FEEDBACK");
  assert.equal(timedOut.trials[0].timedOut, true);
  assert.equal(timedOut.trials[0].reactionTimeMs, null);
  state = e.appointmentReducer(state, { type: "TICK", questionId, now: 4100 });
  state = e.appointmentReducer(state, { type: "ANSWER", questionId, option: state.question.answer, now: 6100 });
  assert.equal(state.trials[0].timedOut, true);
  assert.equal(e.appointmentReducer(state, { type: "TICK", questionId, now: 6101 }), state);
});
test("기억 단계 입력·중복 응답·이전 문항의 타이머·없는 선택지를 무시한다", () => {
  let state = playing();
  const questionId = state.question.id;
  assert.equal(e.appointmentReducer(state, { type: "ANSWER", questionId, option: state.question.answer, now: 200 }), state);
  state = e.appointmentReducer(state, { type: "TICK", questionId, now: 3100 });
  assert.equal(e.appointmentReducer(state, { type: "ANSWER", questionId, option: "없음", now: 3200 }), state);
  state = e.appointmentReducer(state, { type: "ANSWER", questionId, option: state.question.answer, now: 3300 });
  assert.equal(e.appointmentReducer(state, { type: "ANSWER", questionId, option: state.question.answer, now: 3400 }), state);
  assert.equal(e.appointmentReducer(state, { type: "NEXT_QUESTION", questionId: "old", question: e.createAppointmentQuestion("weekday", 1), now: 4000 }), state);
  state = e.appointmentReducer(state, { type: "NEXT_QUESTION", questionId, question: e.createAppointmentQuestion("weekday", 1), now: 4000 });
  assert.equal(e.appointmentReducer(state, { type: "TICK", questionId, now: 99999 }), state);
  assert.equal(state.personIndex, 0);
});
test("4라운드 40문항의 종료·집계·재시작", () => {
  let state = playing("real");
  let now = 100;
  for (let roundIndex = 0; roundIndex < 4; roundIndex++) {
    for (let index = 0; index < 10; index++) {
      assert.equal(state.question.round, e.ROUNDS[roundIndex]);
      assert.equal(state.question.index, index);
      const questionId = state.question.id;
      state = e.appointmentReducer(state, { type: "TICK", questionId, now: now + 3000 });
      state = e.appointmentReducer(state, { type: "ANSWER", questionId, option: state.question.answer, now: now + 3500 });
      now += 4000;
      state = e.appointmentReducer(state, { type: "NEXT_QUESTION", questionId, question: e.createAppointmentQuestion(e.ROUNDS[roundIndex], index + 1), now });
    }
    assert.equal(state.phase, "ROUND_END");
    state = e.appointmentReducer(state, { type: "NEXT_ROUND", now });
    if (roundIndex < 3) state = e.appointmentReducer(state, { type: "START_ROUND", question: e.createAppointmentQuestion(e.ROUNDS[roundIndex + 1], 0), now });
  }
  assert.equal(state.phase, "RESULT");
  const result = e.createAppointmentResult({ mode: state.mode, trials: state.trials, durationMs: now - 100 });
  assert.equal(result.totalCount, 40);
  assert.equal(result.correctCount, 40);
  assert.equal(result.detail.byRound.reduce((sum, stat) => sum + stat.total, 0), 40);
  state = e.appointmentReducer(state, { type: "RESET" });
  assert.equal(state.phase, "INTRO");
  assert.equal(state.trials.length, 0);
  assert.equal(state.mode, "real");
});

test("다른 라운드 시작·역행한 시각·문항 건너뛰기는 진행 상태를 바꾸지 않는다", () => {
  const ready = e.appointmentReducer(e.createInitialAppointmentState(), { type: "START" });
  for (const question of [e.createAppointmentQuestion("bus", 0), e.createAppointmentQuestion("weekday", 1)]) {
    assert.equal(e.appointmentReducer(ready, { type: "START_ROUND", question, now: 100 }), ready);
  }
  let state = playing();
  const questionId = state.question.id;
  state = e.appointmentReducer(state, { type: "TICK", questionId, now: 2100 });
  assert.equal(e.appointmentReducer(state, { type: "TICK", questionId, now: 1100 }), state);
  state = e.appointmentReducer(state, { type: "TICK", questionId, now: 3100 });
  assert.equal(e.appointmentReducer(state, { type: "ANSWER", questionId, option: state.question.answer, now: 3099 }), state);
  state = e.appointmentReducer(state, { type: "ANSWER", questionId, option: state.question.answer, now: 3200 });
  for (const question of [e.createAppointmentQuestion("place", 1), e.createAppointmentQuestion("weekday", 2)]) {
    assert.equal(e.appointmentReducer(state, { type: "NEXT_QUESTION", questionId, question, now: 4000 }), state);
  }
});
test("연습은 요일·위치·메뉴·버스를 한 번씩 제시하고 네 문항 뒤 종료한다", () => {
  let s = playing("practice");
  let now = 100;
  for (let i = 0; i < 4; i++) {
    assert.equal(s.roundIndex, i);
    assert.equal(s.question.round, e.ROUNDS[i]);
    assert.equal(s.question.index, 0);
    const questionId = s.question.id;
    s = e.appointmentReducer(s, { type: "TICK", questionId, now: now + 3000 });
    s = e.appointmentReducer(s, { type: "ANSWER", questionId, option: s.question.answer, now: now + 3500 });
    if (i < 3) assert.equal(e.appointmentReducer(s, { type: "NEXT_QUESTION", questionId, question: e.createAppointmentQuestion(e.ROUNDS[i], 1), now: now + 4000 }), s);
    now += 4000;
    s = e.appointmentReducer(s, { type: "NEXT_QUESTION", questionId, question: e.createAppointmentQuestion(e.ROUNDS[Math.min(i + 1, 3)], 0), now });
    assert.equal(e.appointmentReducer(s, { type: "NEXT_QUESTION", questionId, question: e.createAppointmentQuestion("weekday", 0), now }), s);
  }
  assert.equal(s.phase, "ROUND_END");
  s = e.appointmentReducer(s, { type: "NEXT_ROUND", now });
  assert.equal(s.phase, "RESULT");
  const result = e.createAppointmentResult({ mode: s.mode, trials: s.trials, durationMs: now - 100 });
  assert.equal(result.totalCount, 4);
  assert.deepEqual(result.detail.byRound.map((stat) => stat.total), [1, 1, 1, 1]);
});
