'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { Check, Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { activeEdition, activeEditionNumber, activeQuestions, answerKey, answerLabel, catalog, normalizeTitle, originalQuestions } from './questions';
import type { Answer, Question } from './questions';
import { questionSeconds, recordAttempt, restoreRound } from './trivia-round';
import type { Attempt, Round } from './trivia-round';

const questionMs = questionSeconds * 1000;
const canRetake = process.env.NEXT_PUBLIC_SCREENRANKING_STAGING === '1';
const scoreTitles = [
  'Watch More Movies',
  'The 4 Movies a Year Crowd',
  'Normie',
  'Letterboxd Lurker',
  'Stays for the Credits',
  'SAG Card Earned',
];

const searchCatalog = Object.fromEntries(Object.entries(catalog).map(([kind, entries]) => [
  kind,
  entries.map((answer) => {
    const names = [answer.title, answer.title.replace(/^the\s+/i, ''), ...(answer.aliases ?? [])]
      .map(normalizeTitle);
    const keys = answer.year === undefined
      ? names
      : names.flatMap((name) => [name, `${name}${answer.year}`]);
    return { answer, keys: [...new Set(keys)] };
  }),
])) as Record<Question['kind'], { answer: Answer; keys: string[] }[]>;

function findAnswers(query: string, kind: Question['kind']) {
  const typed = normalizeTitle(query);
  if (typed.length < 2) return { exact: [], suggestions: [] };
  const matches = searchCatalog[kind]
    .map(({ answer, keys }) => {
      const rank = keys.includes(typed) ? 0
        : keys.some((key) => key.startsWith(typed)) ? 1
        : keys.some((key) => key.includes(typed)) ? 2
        : 3;
      return { answer, rank };
    })
    .filter(({ rank }) => rank < 3)
    .sort((left, right) => left.rank - right.rank ||
      left.answer.title.localeCompare(right.answer.title) ||
      (left.answer.year ?? 0) - (right.answer.year ?? 0));
  return {
    exact: matches.filter(({ rank }) => rank === 0).map(({ answer }) => answer),
    suggestions: matches.slice(0, 6).map(({ answer }) => answer),
  };
}

function outcomeLabel(result: Attempt['result']) {
  return { correct: 'Correct', incorrect: 'Incorrect', timeout: 'Time’s up' }[result];
}

const outcomeIcons = { correct: Check, incorrect: X, timeout: Clock };
const outcomeEmojis = { correct: '🎞️', incorrect: '❌', timeout: '⌛️' };

function AnswerFeedback({ result }: { result: Attempt['result'] }) {
  const Icon = outcomeIcons[result];
  return (
    <div className="trivia-feedback" data-outcome={result} role="status">
      <Icon aria-hidden="true" />
      <p>{outcomeLabel(result)}</p>
    </div>
  );
}

function FilmStrip({ score, total }: { score: number; total: number }) {
  return (
    <div
      className="trivia-filmstrip"
      style={{ '--trivia-film-progress': score / total } as CSSProperties}
      role="meter"
      aria-label="Correct answers"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={score}
      aria-valuetext={`${score} out of ${total} correct`}
    >
      {Array.from({ length: total }, (_, index) => (
        <span className="trivia-film-frame" data-filled={index < score} aria-hidden="true" key={index}>
          <span className="trivia-film-window" />
        </span>
      ))}
    </div>
  );
}

function RoundResults({ questions, attempts, onRetake }: {
  questions: readonly Question[];
  attempts: Attempt[];
  onRetake?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const score = attempts.filter(({ result }) => result === 'correct').length;
  const time = Math.ceil(attempts.reduce((sum, item) => sum + item.spentMs, 0) / 1000);
  return (
    <>
      <div className="trivia-results-heading">
        <FilmStrip score={score} total={questions.length} />
        <h1>{scoreTitles[score]}</h1>
        <p className="trivia-intro">{score} out of {questions.length} correct · {time}s answering</p>
      </div>
      <p className="trivia-return">Check back for the next Screen Test.</p>
      <div className="trivia-actions">
        <Button variant="outline" onClick={async () => {
          try {
            const outcomes = attempts.map(({ result }) => outcomeEmojis[result]).join(' ');
            await navigator.clipboard.writeText([
              `Screen Test #${activeEditionNumber} 📽️ ${score}/${questions.length}`,
              outcomes,
              'https://screenranking.com/screen-test',
            ].join('\n\n'));
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}>{copied ? 'Copied' : 'Copy results'}</Button>
        {onRetake && <Button variant="outline" onClick={onRetake}>Retake on staging</Button>}
      </div>
      <ol className="trivia-review">
        {questions.map((question, index) => {
          const item = attempts[index];
          return (
            <li key={question.prompt}>
              <details>
                <summary>
                  <span className="trivia-review-question">{question.prompt}</span>
                  <span className={`trivia-review-guess trivia-${item.result === 'correct' ? 'correct' : 'incorrect'}`}>
                    {outcomeLabel(item.result)}{item.guess && ` · ${item.guess}`}
                  </span>
                </summary>
                <div className="trivia-review-reveal">
                  <p>Accepted answers</p>
                  <ul className="trivia-accepted">
                    {question.answers.map((answer) => {
                      const key = answerKey(answer);
                      const chosen = item.result === 'correct' && item.answerKey === key;
                      return (
                        <li key={key} className={chosen ? 'trivia-chosen' : undefined}>
                          {answerLabel(answer)}{chosen && <span>Your answer</span>}
                        </li>
                      );
                    })}
                  </ul>
                  <p>{question.explanation}</p>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export function ScreenTest() {
  const storageKey = `screen-ranking:screen-test:${activeEdition}`;
  const total = activeQuestions.length;
  const [round, setRound] = useState<Round | null>(null);
  const [ready, setReady] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(questionSeconds);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Answer>();
  const [error, setError] = useState('');
  const questions = round && !round.questionRevision ? originalQuestions : activeQuestions;
  const question = round ? questions[round.index] : undefined;
  const attempt = round?.attempts[round.index];
  const deadline = round && question && !attempt ? round.deadline : null;
  const kind = question?.kind ?? 'movie';
  const { exact, suggestions } = useMemo(() => findAnswers(query, kind), [kind, query]);

  useEffect(() => {
    const sync = () => {
      try {
        setRound(restoreRound(window.localStorage.getItem(storageKey), total));
        setReady(true);
      } catch {
        setStorageFailed(true);
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) sync();
    };
    sync();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [storageKey, total]);

  const updateRound = useCallback((change: (current: Round | null) => Round | null) => {
    const apply = () => {
      const current = restoreRound(window.localStorage.getItem(storageKey), total);
      const next = change(current);
      if (next && next !== current) window.localStorage.setItem(storageKey, JSON.stringify(next));
      if (canRetake && current && !next) window.localStorage.removeItem(storageKey);
      setRound(next);
    };
    try {
      if (navigator.locks) {
        void navigator.locks.request(storageKey, apply).catch(() => setStorageFailed(true));
      } else {
        apply();
      }
    } catch {
      setStorageFailed(true);
    }
  }, [storageKey, total]);

  useEffect(() => {
    if (deadline === null) return;
    const update = () => {
      const now = Date.now();
      const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
      setSecondsLeft(seconds);
      if (!seconds) {
        window.clearInterval(interval);
        updateRound((current) => recordAttempt(current, deadline, now));
      }
    };
    const interval = window.setInterval(update, 100);
    update();
    return () => window.clearInterval(interval);
  }, [deadline, updateRound]);

  function beginQuestion(index: number) {
    setSecondsLeft(questionSeconds);
    setQuery('');
    setSelected(undefined);
    setError('');
    updateRound((current) => {
      const timing = { deadline: Date.now() + questionMs, durationMs: questionMs };
      if (!current) {
        return index === 0 ? { index: 0, attempts: [], ...timing, questionRevision: 2 } : null;
      }
      if (current.index !== index - 1 || current.attempts.length !== index) return current;
      return { ...current, index, ...timing };
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question || deadline === null || !query.trim()) return;
    const now = Date.now();
    if (!selected && exact.length > 1 && now < deadline) {
      setError(kind === 'movie' ? 'Choose a movie and year from the suggestions.' : 'Choose a name from the suggestions.');
      return;
    }
    const answer = selected ?? exact[0];
    const correct = question.answers.find((candidate) => answer && answerKey(candidate) === answerKey(answer));
    const guess = { label: answer ? answerLabel(answer) : query.trim(), answerKey: correct && answerKey(correct) };
    updateRound((current) => recordAttempt(current, deadline, now, guess));
  }

  if (storageFailed) {
    return <p role="alert">Screen Test needs browser storage to save your attempt. Enable it and reload to play.</p>;
  }
  if (!ready) return <p role="status">Loading Screen Test…</p>;

  if (!round) {
    return (
      <>
        <h1>Screen Test</h1>
        <p className="trivia-intro">
          Five film trivia questions. You have {questionSeconds} seconds and one guess per question.
        </p>
        <div className="trivia-actions">
          <Button size="lg" onClick={() => beginQuestion(0)}>Start Screen Test</Button>
        </div>
      </>
    );
  }

  if (!question) {
    return (
      <RoundResults
        questions={questions}
        attempts={round.attempts}
        onRetake={canRetake ? () => updateRound((current) =>
          current?.index === total && current.deadline === round.deadline ? null : current,
        ) : undefined}
      />
    );
  }

  const score = round.attempts.filter(({ result }) => result === 'correct').length;
  return (
    <div className="trivia-live">
      <FilmStrip score={score} total={total} />
      <div className="trivia-live-content">
        <div className="trivia-progress">
          <span>Question {round.index + 1} of {total}</span>
          {!attempt && (
            <span aria-label="Time remaining" className={secondsLeft <= 5 ? 'trivia-incorrect' : undefined}>
              {secondsLeft}s
            </span>
          )}
        </div>
        <div className="trivia-question" key={round.index}>
          <h1>{question.prompt}</h1>
          {attempt ? (
            <>
              <AnswerFeedback result={attempt.result} />
              <div className="trivia-actions">
                <Button autoFocus onClick={() => beginQuestion(round.index + 1)}>
                  {round.index + 1 === total ? 'See results' : 'Next question'}
                </Button>
              </div>
            </>
          ) : (
            <form onSubmit={submit}>
              <label htmlFor="trivia-title">{kind === 'person' ? 'Person’s name' : 'Movie title'}</label>
              <input
                id="trivia-title"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelected(undefined);
                  setError('');
                }}
                type="search"
                autoFocus
                autoComplete="off"
                maxLength={160}
                placeholder={kind === 'person' ? 'Search by name' : 'Search by title or title and year'}
                aria-describedby={error ? 'trivia-search-error' : undefined}
              />
              {!selected && suggestions.length > 0 && (
                <ul className="trivia-suggestions" aria-label={kind === 'person' ? 'Matching people' : 'Matching movies'}>
                  {suggestions.map((answer) => (
                    <li key={answerKey(answer)}>
                      <button type="button" onClick={() => {
                        setSelected(answer);
                        setQuery(answerLabel(answer));
                        setError('');
                      }}>{answer.title}{answer.year && <span>{answer.year}</span>}</button>
                    </li>
                  ))}
                </ul>
              )}
              {error && <p id="trivia-search-error" role="alert">{error}</p>}
              <div className="trivia-actions">
                <Button type="submit" disabled={!query.trim()}>Lock answer</Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
