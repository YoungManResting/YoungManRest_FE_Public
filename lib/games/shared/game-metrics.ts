/** 게임마다 다른 응답 모델을 공통 지표로 환산하는 계산기. */

export type MetricTrial = {
  isCorrect: boolean;
  /** 반응 시간을 측정하지 않는 문항은 `null` */
  reactionTimeMs: number | null;
};

export type AccuracyStat = {
  total: number;
  correct: number;
  /** 시도가 없으면 `null` */
  accuracy: number | null;
};

export type TrialSummary = {
  totalCount: number;
  correctCount: number;
  accuracy: number | null;
  averageReactionTimeMs: number | null;
  bestStreak: number;
};

export function accuracyOf(correct: number, total: number) {
  return total === 0 ? null : Math.round((correct / total) * 1000) / 10;
}

export function summarizeAccuracy(trials: readonly MetricTrial[]): AccuracyStat {
  const correct = trials.filter(({ isCorrect }) => isCorrect).length;

  return { total: trials.length, correct, accuracy: accuracyOf(correct, trials.length) };
}

/** 잘못 답한 문항은 반응 속도 평균에서 제외한다. */
export function averageReactionTime(trials: readonly MetricTrial[]) {
  const measured = trials.filter(
    (trial): trial is MetricTrial & { reactionTimeMs: number } =>
      trial.isCorrect && trial.reactionTimeMs !== null,
  );
  if (measured.length === 0) return null;

  const total = measured.reduce((sum, { reactionTimeMs }) => sum + reactionTimeMs, 0);
  return Math.round(total / measured.length);
}

export function bestStreakOf(trials: readonly MetricTrial[]) {
  let best = 0;
  let current = 0;

  for (const { isCorrect } of trials) {
    current = isCorrect ? current + 1 : 0;
    best = Math.max(best, current);
  }

  return best;
}

export function summarizeTrials(trials: readonly MetricTrial[]): TrialSummary {
  const { total, correct, accuracy } = summarizeAccuracy(trials);

  return {
    totalCount: total,
    correctCount: correct,
    accuracy,
    averageReactionTimeMs: averageReactionTime(trials),
    bestStreak: bestStreakOf(trials),
  };
}
