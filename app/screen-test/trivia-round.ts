export const questionSeconds = 35;

export type Attempt = {
  result: 'correct' | 'incorrect' | 'timeout';
  guess?: string;
  answerKey?: string;
  spentMs: number;
};

export type Round = {
  index: number;
  deadline: number;
  durationMs?: number;
  attempts: Attempt[];
  questionRevision?: 2;
};

export function restoreRound(raw: string | null, count: number): Round | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Round | null;
    if (
      value &&
      Number.isInteger(value.index) &&
      value.index >= 0 &&
      value.index <= count &&
      Number.isFinite(value.deadline) &&
      (value.durationMs === undefined || (Number.isFinite(value.durationMs) && value.durationMs > 0)) &&
      (value.questionRevision === undefined || value.questionRevision === 2) &&
      Array.isArray(value.attempts) &&
      (value.attempts.length === value.index ||
        (value.index < count && value.attempts.length === value.index + 1)) &&
      value.attempts.every((attempt) =>
        attempt &&
        ['correct', 'incorrect', 'timeout'].includes(attempt.result) &&
        Number.isFinite(attempt.spentMs) &&
        (attempt.guess === undefined || typeof attempt.guess === 'string') &&
        (attempt.answerKey === undefined || typeof attempt.answerKey === 'string'),
      )
    ) return value;
  } catch {
    // An unreadable save can be replaced when a new attempt starts.
  }
  return null;
}

export function recordAttempt(
  round: Round | null,
  deadline: number,
  now: number,
  guess?: { label: string; answerKey?: string },
) {
  if (!round || round.deadline !== deadline || round.attempts.length !== round.index) return round;
  // Older rounds were started with a 25-second timer and did not save its duration.
  const questionMs = round.durationMs ?? 25_000;
  const attempt: Attempt = now >= deadline
    ? { result: 'timeout', spentMs: questionMs }
    : {
        result: guess?.answerKey ? 'correct' : 'incorrect',
        guess: guess?.label,
        answerKey: guess?.answerKey,
        spentMs: Math.max(0, questionMs - (deadline - now)),
      };
  return { ...round, attempts: [...round.attempts, attempt] };
}
