'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code,
  Download,
  EyeOff,
  ExternalLink,
  Film,
  Keyboard,
  Play,
  RotateCcw,
  Save,
  Share2,
  Trophy,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import type { Movie } from '@/app/data/movies';
import { GameNavigation } from './game-navigation';
import { buildTasteProfile } from './taste-profile';
import { TasteProfileCard, UnseenPicks } from './taste-results';
import {
  createFullRankingCard,
  createTopTwentyCard,
  downloadRankingImage,
  type ExportRankingItem,
} from '@/app/components/ranking-export';
import {
  applyChoice,
  cloneState,
  createSortState,
  estimateRemainingComparisons,
  groupResultIds,
  prepareNextPair,
  type BattleResult,
  type SortState,
} from '@/app/components/sort-engine';

const ASSET_PREFIX = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const SHOWCASE_COUNT = 10;

type BattleTransition = {
  id: number;
  left: Movie;
  right: Movie;
  choice: BattleResult;
};

type SavedSort = {
  version: string;
  state: SortState;
  history: SortState[];
  savedAt: number;
};

type WebMcpTool = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: { readOnlyHint: boolean; untrustedContentHint: boolean };
  execute: (input: unknown) => Promise<unknown>;
};

declare global {
  interface Document {
    modelContext?: {
      registerTool: (
        tool: WebMcpTool,
        options?: { signal?: AbortSignal },
      ) => void | Promise<void>;
    };
  }
}

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function formatTimeRemaining(seconds: number) {
  if (seconds < 60) return 'under 1 min left';

  const minutes = seconds / 60;
  if (minutes < 10) return `about ${Math.max(1, Math.round(minutes))} min left`;
  if (minutes < 60) {
    return `about ${Math.max(5, Math.round(minutes / 5) * 5)} min left`;
  }

  const roundedMinutes = Math.round(minutes / 15) * 15;
  const hours = Math.floor(roundedMinutes / 60);
  const extraMinutes = roundedMinutes % 60;
  return extraMinutes
    ? `about ${hours} hr ${extraMinutes} min left`
    : `about ${hours} hr left`;
}

function Poster({ movie }: { movie: Movie }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  return (
    <div className="poster-frame" data-status={status}>
      {status !== 'failed' ? (
        <Image
          src={movie.poster}
          alt={`${movie.title} poster`}
          className="poster-image"
          fill
          sizes="(max-width: 760px) 48vw, 420px"
          unoptimized
          loading="eager"
          onLoad={() => setStatus('ready')}
          onError={() => setStatus('failed')}
        />
      ) : (
        <div
          className="poster-fallback"
          aria-label={`${movie.title} poster unavailable`}
        >
          <Film aria-hidden="true" />
          <span>{movie.title}</span>
        </div>
      )}
      <div className="poster-shade" />
    </div>
  );
}

function ChoiceContent({ movie, side }: { movie: Movie; side: 'left' | 'right' }) {
  return (
    <>
      <Poster movie={movie} />
      <span className="choice-footer">
        <span className="choice-title" data-long={movie.title.length > 27}>{movie.title}</span>
        <span className="choice-key" aria-hidden="true">
          {side === 'right' && <ArrowRight />}
          <Kbd>{side === 'left' ? 'H' : 'L'}</Kbd>
          {side === 'left' && <ArrowLeft />}
        </span>
      </span>
    </>
  );
}

function buildResultGroups(state: SortState, byId: Map<string, Movie>) {
  return groupResultIds(state).flatMap((group) => {
    const movies = group.ids.flatMap((id) => {
      const movie = byId.get(id);
      return movie ? [movie] : [];
    });
    return movies.length ? [{ rank: group.rank, movies }] : [];
  });
}

function subscribeToSaves(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

export function MovieSorter({
  movies,
  sorterId,
  saveKey,
  dataVersion,
  lastUpdated = 'September 15, 2026',
  listLabel,
  shareListName = listLabel,
  heroImages,
  sampleResult,
  titleKind = 'movie',
  preview = false,
}: {
  movies: Movie[];
  sorterId: string;
  saveKey: string;
  dataVersion: string;
  lastUpdated?: string;
  listLabel: string;
  shareListName?: string;
  sampleResult?: Pick<SortState, 'result' | 'unseen' | 'decisions'>;
  titleKind?: 'movie' | 'show';
  preview?: boolean;
  heroImages: {
    left: string;
    right: string;
  };
}) {
  const hasMovieInsights = titleKind === 'movie' && !preview;
  const navigation = <GameNavigation mode={listLabel} preview={preview} />;
  const [state, setState] = useState<SortState | null>(() =>
    sampleResult
      ? {
          ...sampleResult,
          runId: '',
          pending: [],
          built: [],
          left: null,
          right: null,
          leftIndex: 0,
          rightIndex: 0,
          merged: [],
          choices: [],
        }
      : null,
  );
  const [history, setHistory] = useState<SortState[]>([]);
  const savedProgress = useSyncExternalStore(
    subscribeToSaves,
    () => {
      if (state) return null;
      try {
        return window.localStorage.getItem(saveKey);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const hasSave = useMemo(() => {
    if (!savedProgress) return false;
    try {
      return (JSON.parse(savedProgress) as SavedSort).version === dataVersion;
    } catch {
      return false;
    }
  }, [savedProgress, dataVersion]);
  const [notice, setNotice] = useState<string | null>(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareCard, setShareCard] = useState<{
    blob: Blob;
    previewUrl: string;
  } | null>(null);
  const [isCreatingShareCard, setIsCreatingShareCard] = useState(false);
  const [isCreatingFullRanking, setIsCreatingFullRanking] = useState(false);
  const [paceSamples, setPaceSamples] = useState<number[]>([]);
  const [battleTransition, setBattleTransition] =
    useState<BattleTransition | null>(null);
  const lastChoiceAt = useRef<number | null>(null);
  const transitionId = useRef(0);
  const byId = useMemo(
    () => new Map(movies.map((movie) => [movie.id, movie])),
    [movies],
  );
  const resultGroups = useMemo(
    () => (state?.result ? buildResultGroups(state, byId) : []),
    [byId, state],
  );
  const exportRanking = useMemo<ExportRankingItem[]>(
    () =>
      resultGroups.flatMap((group) =>
        group.movies.map((movie) => ({
          movie,
          rank: group.rank,
        })),
      ),
    [resultGroups],
  );
  const unseenMovies = useMemo(
    () => (state?.unseen ?? []).flatMap((id) => byId.get(id) ?? []),
    [byId, state?.unseen],
  );
  const tasteProfile = useMemo(
    () =>
      state?.result && hasMovieInsights
        ? buildTasteProfile(
            exportRanking.map(({ movie }) => movie),
            unseenMovies,
          )
        : null,
    [exportRanking, hasMovieInsights, state?.result, unseenMovies],
  );
  const isComplete = state?.result != null;

  useEffect(() => {
    if (!state?.left || !state.right) return;
    // Warm the next two posters while the player decides.
    const nextLeft = state.left[state.leftIndex + 1];
    const nextRight = state.right[state.rightIndex + 1];
    const upcoming = nextLeft || nextRight
      ? [nextLeft, nextRight]
      : [state.pending[0]?.[0], state.pending[1]?.[0]];
    for (const id of upcoming) {
      const movie = byId.get(id);
      if (!movie) continue;
      const poster = new window.Image();
      poster.fetchPriority = 'low';
      poster.src = movie.poster;
    }
  }, [byId, state]);

  useEffect(() => {
    if (isComplete && !sampleResult) window.scrollTo(0, 0);
  }, [isComplete, sampleResult]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(
    () => () => {
      if (shareCard) URL.revokeObjectURL(shareCard.previewUrl);
    },
    [shareCard],
  );

  const saveProgress = useCallback(
    (showNotice = true) => {
      if (!state || state.result) return;
      const saved: SavedSort = {
        version: dataVersion,
        state,
        history: history.slice(-80),
        savedAt: Date.now(),
      };
      window.localStorage.setItem(saveKey, JSON.stringify(saved));
      if (showNotice) {
        setNotice('Progress saved on this device');
      }
    },
    [dataVersion, history, saveKey, state],
  );

  const startSorting = useCallback(() => {
    setState(createSortState(movies.map((movie) => movie.id)));
    setHistory([]);
    setPaceSamples([]);
    setBattleTransition(null);
    lastChoiceAt.current = null;
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [movies]);

  const loadProgress = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(saveKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as SavedSort;
      if (saved.version !== dataVersion) return;
      setState(prepareNextPair(saved.state));
      setHistory(saved.history ?? []);
      setPaceSamples([]);
      setBattleTransition(null);
      lastChoiceAt.current = null;
      setNotice('Progress restored');
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch {
      setNotice('Unable to restore this ranking');
      window.localStorage.removeItem(saveKey);
    }
  }, [dataVersion, saveKey]);

  const choose = useCallback(
    (choice: BattleResult) => {
      if (!state || state.result) return;

      const now = performance.now();
      if (lastChoiceAt.current !== null) {
        const sample = (now - lastChoiceAt.current) / 1000;
        if (sample >= 0.35 && sample <= 20) {
          setPaceSamples((samples) => [...samples, sample].slice(-20));
        }
      }
      lastChoiceAt.current = now;

      const leftId = state.left?.[state.leftIndex];
      const rightId = state.right?.[state.rightIndex];
      const left = leftId ? byId.get(leftId) : undefined;
      const right = rightId ? byId.get(rightId) : undefined;
      if (left && right && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const id = transitionId.current + 1;
        transitionId.current = id;
        setBattleTransition({ id, left, right, choice });
        window.setTimeout(() => {
          setBattleTransition((transition) =>
            transition?.id === id ? null : transition,
          );
        }, 240);
      }

      setHistory((previous) => [...previous.slice(-79), cloneState(state)]);
      setState(applyChoice(state, choice));
    },
    [byId, state],
  );

  const undo = useCallback(() => {
    if (!history.length) return;
    const previous = history[history.length - 1];
    setState(previous);
    setHistory((items) => items.slice(0, -1));
    setBattleTransition(null);
    lastChoiceAt.current = null;
    setNotice('Last choice undone');
  }, [history]);

  const reset = useCallback(() => {
    setState(null);
    setHistory([]);
    setNotice(null);
    setShareDialogOpen(false);
    setShareCard(null);
    setPaceSamples([]);
    setBattleTransition(null);
    lastChoiceAt.current = null;
    window.localStorage.removeItem(saveKey);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [saveKey]);

  const copyRanking = useCallback(async () => {
    if (!state?.result) return;
    const rankedText = resultGroups
      .flatMap((group) =>
        group.movies.map((movie) => `${group.rank}. ${movie.title}`),
      )
      .join('\n');
    const unseenText = unseenMovies.length
      ? `\n\nHaven’t seen\n${unseenMovies.map((movie) => `• ${movie.title}`).join('\n')}`
      : '';
    await navigator.clipboard.writeText(`${rankedText}${unseenText}`);
    setNotice('Ranking copied to clipboard');
  }, [resultGroups, state, unseenMovies]);

  const openShareCard = useCallback(async () => {
    if (!state?.result?.length) return;
    setShareDialogOpen(true);
    if (shareCard || isCreatingShareCard) return;

    setIsCreatingShareCard(true);
    try {
      const blob = await createTopTwentyCard({
        ranking: exportRanking,
        listName: shareListName,
        unseenCount: unseenMovies.length,
        decisionCount: state.decisions,
        tasteProfile,
        titleKind,
      });
      setShareCard({ blob, previewUrl: URL.createObjectURL(blob) });
    } catch {
      setShareDialogOpen(false);
      setNotice('A poster couldn’t load. Please try again.');
    } finally {
      setIsCreatingShareCard(false);
    }
  }, [
    exportRanking,
    isCreatingShareCard,
    shareCard,
    shareListName,
    state,
    tasteProfile,
    titleKind,
    unseenMovies.length,
  ]);

  const downloadShareCard = useCallback(() => {
    if (!shareCard) return;
    downloadRankingImage(
      shareCard.blob,
      `screen-ranking-${sorterId}-top-20.png`,
    );
    setNotice('Share card downloaded');
  }, [shareCard, sorterId]);

  const sharePreparedCard = useCallback(async () => {
    if (!shareCard) return;
    const filename = `screen-ranking-${sorterId}-top-20.png`;
    const file = new File([shareCard.blob], filename, { type: 'image/png' });

    try {
      if (
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          files: [file],
          title: `${shareListName} · My ranking`,
          text: 'Made with Screen Ranking — https://screenranking.com',
        });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }

    downloadRankingImage(shareCard.blob, filename);
    setNotice('Share card downloaded');
  }, [shareCard, shareListName, sorterId]);

  const downloadFullRanking = useCallback(async () => {
    if (!state?.result?.length || isCreatingFullRanking) return;
    setIsCreatingFullRanking(true);
    try {
      const blob = await createFullRankingCard({
        ranking: exportRanking,
        unseenMovies,
        listName: shareListName,
        decisionCount: state.decisions,
        titleKind,
      });
      downloadRankingImage(blob, `screen-ranking-${sorterId}-complete.png`);
      setNotice('Full ranking downloaded');
    } catch {
      setNotice('A poster couldn’t load. Please try again.');
    } finally {
      setIsCreatingFullRanking(false);
    }
  }, [
    exportRanking,
    isCreatingFullRanking,
    shareListName,
    sorterId,
    state,
    titleKind,
    unseenMovies,
  ]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.metaKey || event.ctrlKey || event.altKey || target.closest('input, textarea, select')) return;
      if (event.key === 'Enter' && target.closest('a, button')) return;

      if (!state) {
        if (event.key === 'Enter' || event.key.toLowerCase() === 's') {
          event.preventDefault();
          startSorting();
        } else if (event.key.toLowerCase() === 'l' && hasSave) {
          event.preventDefault();
          loadProgress();
        }
        return;
      }

      if (state.result) return;
      const key = event.key.toLowerCase();
      if (event.shiftKey && key === 'h') {
        event.preventDefault();
        choose('unseen-left');
      } else if (event.shiftKey && key === 'l') {
        event.preventDefault();
        choose('unseen-right');
      } else if (
        key === 'h' ||
        event.key === 'ArrowLeft' ||
        event.key === '1'
      ) {
        event.preventDefault();
        choose('left');
      } else if (key === 'k' || event.key === 'ArrowUp' || event.key === '2') {
        event.preventDefault();
        choose('unseen-both');
      } else if (
        key === 'l' ||
        event.key === 'ArrowRight' ||
        event.key === '3'
      ) {
        event.preventDefault();
        choose('right');
      } else if (key === 'j' || event.key === 'ArrowDown') {
        event.preventDefault();
        undo();
      } else if (key === 's') {
        event.preventDefault();
        saveProgress();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choose, hasSave, loadProgress, saveProgress, startSorting, state, undo]);

  useEffect(() => {
    const context = document.modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();

    const register = async () => {
      await context.registerTool(
        {
          name: 'start_movie_sort',
          title: `Start ${titleKind} sort`,
          description: `Start a fresh head-to-head ranking of all ${movies.length} ${titleKind}s.`,
          inputSchema: {
            type: 'object',
            properties: {},
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false, untrustedContentHint: false },
          execute: async () => {
            startSorting();
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() => resolve()),
            );
            return { status: 'started', movieCount: movies.length };
          },
        },
        { signal: lifecycle.signal },
      );

      await context.registerTool(
        {
          name: 'choose_movie_in_current_battle',
          title: `Choose a ${titleKind}`,
          description: `Choose the left or right ${titleKind}, or remove one or both unseen titles from the ranking.`,
          inputSchema: {
            type: 'object',
            properties: {
              choice: {
                type: 'string',
                enum: [
                  'left',
                  'right',
                  'unseen-left',
                  'unseen-right',
                  'unseen-both',
                ],
              },
            },
            required: ['choice'],
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false, untrustedContentHint: false },
          execute: async (input) => {
            if (!state || state.result || !state.left || !state.right) {
              throw new Error(`No active ${titleKind} battle. Start a sort first.`);
            }
            const value = (input as { choice?: unknown })?.choice;
            if (
              value !== 'left' &&
              value !== 'right' &&
              value !== 'unseen-left' &&
              value !== 'unseen-right' &&
              value !== 'unseen-both'
            ) {
              throw new Error('Choice is not supported.');
            }
            choose(value);
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() => resolve()),
            );
            return {
              status: 'recorded',
              choice: value,
              decision: state.decisions + 1,
            };
          },
        },
        { signal: lifecycle.signal },
      );
    };

    void register().catch(() => undefined);
    return () => lifecycle.abort();
  }, [choose, movies.length, startSorting, state, titleKind]);

  useEffect(() => {
    if (sampleResult) return;
    if (state && !state.result && state.decisions > 0) {
      const saved: SavedSort = {
        version: dataVersion,
        state,
        history: history.slice(-80),
        savedAt: Date.now(),
      };
      window.localStorage.setItem(saveKey, JSON.stringify(saved));
    } else if (state?.result) {
      window.localStorage.removeItem(saveKey);
    }
  }, [dataVersion, history, sampleResult, saveKey, state]);

  useEffect(() => {
    if (!hasMovieInsights || !state?.result || !state.runId) return;
    if (window.location.hostname !== 'screenranking.com') return;

    const submit = async () => {
      try {
        const response = await fetch(`${ASSET_PREFIX}/analytics/completions`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            version: 2,
            runId: state.runId,
            sorterId,
            listVersion: dataVersion,
            decisionCount: state.decisions,
            movieCount: movies.length,
            choices: state.choices,
            ranking: state.result,
            unseen: state.unseen,
          }),
          keepalive: true,
        });
        if (!response.ok) throw new Error('Analytics submission failed');
      } catch {
        // Analytics must never interrupt or delay the completed ranking.
      }
    };

    void submit();
  }, [dataVersion, hasMovieInsights, movies.length, sorterId, state]);

  if (!state) {
    return (
      <main className="site-shell home-view">
        <header className="site-header">
          {navigation}
          <a
            className="header-link"
            href="https://github.com/imnerf/movie-sorter-v2"
            target="_blank"
            rel="noreferrer"
          >
            Source <ExternalLink aria-hidden="true" />
          </a>
        </header>

        <section id="top" className="home-hero" aria-labelledby="hero-title">
          <div className="portrait portrait-left" aria-hidden="true">
            <Image src={heroImages.left} alt="" fill sizes="32vw" priority />
          </div>

          <div className="hero-copy">
            <p className="eyebrow">Head to head</p>
            <h1 id="hero-title">
              Choose between two.
              <br />
              Find your favorite.
            </h1>
            <p className="hero-intro">
              Work through a series of head-to-head {titleKind} battles. Your choices
              become a ranked list that is entirely your own.
            </p>
            <div className="hero-actions">
              <Button className="start-button" size="lg" onClick={startSorting}>
                <Play aria-hidden="true" fill="currentColor" />
                Start with {movies.length} {titleKind}s
              </Button>
              {hasSave && (
                <Button
                  className="resume-button"
                  variant="outline"
                  size="lg"
                  onClick={loadProgress}
                >
                  Resume saved sort
                </Button>
              )}
            </div>
            <p className="hero-hint">
              Pick the {titleKind} you prefer. Mark anything you haven’t seen and it
              won’t be ranked.
            </p>
          </div>

          <div className="portrait portrait-right" aria-hidden="true">
            <Image src={heroImages.right} alt="" fill sizes="32vw" priority />
          </div>
        </section>

        <section className="how-it-works" aria-label="How it works">
          <div>
            <span>01</span>
            <h2>Make the call</h2>
            <p>Choose left or right. Remove unseen titles with one tap.</p>
          </div>
          <div>
            <span>02</span>
            <h2>Take your time</h2>
            <p>Undo any choice and save your progress on this device.</p>
          </div>
          <div>
            <span>03</span>
            <h2>Get the list</h2>
            <p>Finish with every {titleKind} you’ve seen ranked from favorite down.</p>
          </div>
        </section>

        <section className="keyboard-strip" aria-label="Keyboard shortcuts">
          <Keyboard aria-hidden="true" />
          <p>
            <Kbd>H</Kbd> or <Kbd>←</Kbd> left
          </p>
          <p>
            <Kbd>K</Kbd> or <Kbd>↑</Kbd> haven’t seen either
          </p>
          <p>
            <Kbd>L</Kbd> or <Kbd>→</Kbd> right
          </p>
          <p>
            <Kbd>J</Kbd> or <Kbd>↓</Kbd> undo
          </p>
          <p>
            <Kbd>S</Kbd> save
          </p>
        </section>

        <footer className="site-footer">
          <p className="ranking-tagline">Hundreds of matchups. Zero right answers.</p>
          <div className="footer-links">
            <a
              href="https://github.com/imnerf/movie-sorter-v2"
              target="_blank"
              rel="noreferrer"
            >
              <Code aria-hidden="true" /> Source code
            </a>
            <a
              href="https://sorter.neocities.org/kanye/"
              target="_blank"
              rel="noreferrer"
            >
              Original inspiration <ExternalLink aria-hidden="true" />
            </a>
            <a
              href="https://letterboxd.com/nerfaveli"
              target="_blank"
              rel="noreferrer"
            >
              Created by Nerf <ExternalLink aria-hidden="true" />
            </a>
          </div>
          <div className="tmdb-credit">
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noreferrer"
            >
              <Image
                src={`${ASSET_PREFIX}/brand/tmdb.svg`}
                alt="The Movie Database"
                width={90}
                height={40}
                unoptimized
              />
            </a>
            <p>
              This product uses the TMDB API but is not endorsed or certified by
              TMDB.
            </p>
          </div>
          {hasMovieInsights && (
            <p className="last-updated">Latest update · {lastUpdated}</p>
          )}
        </footer>
      </main>
    );
  }

  if (state.result) {
    const rankedMovies = resultGroups.flatMap((group) =>
      group.movies.map((movie) => ({
        movie,
        rank: String(group.rank),
      })),
    );
    const showcaseMovies = rankedMovies.slice(0, SHOWCASE_COUNT);
    const remainingMovies = rankedMovies.slice(SHOWCASE_COUNT);
    const shareCount = Math.min(20, rankedMovies.length);
    return (
      <main className="site-shell results-view">
        <header className="site-header">
          {navigation}
          <span className="completion-label">
            <Check aria-hidden="true" /> Sort complete
          </span>
        </header>

        <section className="results-header">
          <div className="trophy-mark">
            <Trophy aria-hidden="true" />
          </div>
          <p className="eyebrow">Your final ranking</p>
          <h1>A list worth arguing about.</h1>
          <p>
            {state.result.length} ranked
            {state.unseen.length > 0
              ? `, ${state.unseen.length} haven’t seen`
              : ''}
            , through {state.decisions} decisions.
          </p>
          <div className="results-actions">
            <Button
              size="lg"
              onClick={openShareCard}
              disabled={!state.result.length}
            >
              <Share2 aria-hidden="true" />{' '}
              {shareCount ? `Share Top ${shareCount}` : 'Share ranking'}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={downloadFullRanking}
              disabled={isCreatingFullRanking || !state.result.length}
            >
              {isCreatingFullRanking ? (
                <Spinner aria-hidden="true" />
              ) : (
                <Download aria-hidden="true" />
              )}
              {isCreatingFullRanking ? 'Creating image…' : 'Download full list'}
            </Button>
            <Button size="lg" variant="ghost" onClick={copyRanking}>
              Copy as text
            </Button>
          </div>
        </section>

        <section className="ranking-board" aria-label={`Complete ${titleKind} ranking`}>
          {tasteProfile && <TasteProfileCard profile={tasteProfile} />}
          {showcaseMovies.length > 0 && (
            <>
              <h2 className="ranking-section-title" id="ranking-showcase-title">
                Top {showcaseMovies.length}
              </h2>
              <ol
                className={`ranking-showcase${showcaseMovies.length === SHOWCASE_COUNT ? ' ranking-showcase-full' : ''}`}
                aria-labelledby="ranking-showcase-title"
              >
                {showcaseMovies.map(({ movie, rank }) => (
                  <li
                    className="ranking-card"
                    key={movie.id}
                    title={movie.title}
                  >
                    <Image
                      src={movie.poster}
                      alt={movie.title}
                      width={rank === '1' ? 500 : 220}
                      height={rank === '1' ? 750 : 330}
                      unoptimized
                      loading={rank === '1' ? 'eager' : 'lazy'}
                    />
                    <span className="showcase-rank">{rank}</span>
                  </li>
                ))}
              </ol>
            </>
          )}

          {remainingMovies.length > 0 && (
            <>
              <h2
                className="ranking-section-title"
                id="ranking-remaining-title"
              >
                The rest of your ranking
              </h2>
              <ol
                className="ranking-columns"
                start={SHOWCASE_COUNT + 1}
                aria-labelledby="ranking-remaining-title"
              >
                {remainingMovies.map(({ movie, rank }) => (
                  <li className="ranking-compact-row" key={movie.id}>
                    <span className="compact-rank">{rank}</span>
                    <span className="compact-title">{movie.title}</span>
                  </li>
                ))}
              </ol>
            </>
          )}

          {unseenMovies.length > 0 && (
            <section className="unseen-results" aria-labelledby="unseen-title">
              <div className="unseen-results-heading">
                <EyeOff aria-hidden="true" />
                <h2 id="unseen-title">Haven’t seen</h2>
                <span>{unseenMovies.length}</span>
              </div>
              {tasteProfile && <UnseenPicks picks={tasteProfile.picks} />}
              <ul className="unseen-results-list">
                {unseenMovies.map((movie) => (
                  <li key={movie.id}>{movie.title}</li>
                ))}
              </ul>
            </section>
          )}
        </section>

        <footer className="results-footer">
          {!sampleResult && hasMovieInsights && (
            <p>
              Completed rankings contribute to anonymous community stats. No
              account or personal details are collected.
            </p>
          )}
          {!sampleResult && (
            <Button variant="ghost" onClick={reset}>
              <RotateCcw aria-hidden="true" /> New sort
            </Button>
          )}
        </footer>

        <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
          <DialogContent className="share-card-dialog">
            <DialogHeader>
              <DialogTitle>Your Top {shareCount}</DialogTitle>
              <DialogDescription>
                A story-sized card with up to five posters, up to twenty ranked
                {titleKind}s{hasMovieInsights && ', and a short taste profile when available'}.
              </DialogDescription>
            </DialogHeader>

            <div className="share-card-preview" aria-live="polite">
              {shareCard ? (
                <Image
                  src={shareCard.previewUrl}
                  alt={`Share card preview for ${shareListName}`}
                  width={1080}
                  height={1920}
                  unoptimized
                />
              ) : (
                <div className="share-card-loading">
                  <Spinner aria-hidden="true" />
                  <span>Creating your card…</span>
                </div>
              )}
            </div>

            <DialogFooter className="share-card-actions">
              <Button
                variant="outline"
                onClick={downloadShareCard}
                disabled={!shareCard}
              >
                <Download aria-hidden="true" /> Download
              </Button>
              <Button onClick={sharePreparedCard} disabled={!shareCard}>
                <Share2 aria-hidden="true" /> Share image
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {notice && <output className="toast">{notice}</output>}
      </main>
    );
  }

  const leftMovie = byId.get(state.left![state.leftIndex])!;
  const rightMovie = byId.get(state.right![state.rightIndex])!;
  const remainingComparisons = estimateRemainingComparisons(state);
  const estimatedTotal = state.decisions + remainingComparisons;
  const progress = Math.min(
    99,
    Math.round((state.decisions / Math.max(estimatedTotal, 1)) * 100),
  );
  const pace = paceSamples.length >= 8 ? median(paceSamples) : null;
  const timeRemaining = pace
    ? formatTimeRemaining(remainingComparisons * pace)
    : 'Learning your pace…';

  return (
    <main className="site-shell sorting-view">
      <header className="sort-header">
        {navigation}
        <div className="sort-progress">
          <div className="progress-copy">
            <span aria-live="polite" aria-atomic="true">Round {state.decisions + 1}</span>
            <span
              className="pace-estimate"
              title={
                pace
                  ? `Approximately ${remainingComparisons} decisions remaining at your current pace`
                  : 'A time estimate appears after your first few decisions'
              }
            >
              {timeRemaining}
            </span>
          </div>
          <Progress
            value={progress}
            aria-label={`${progress}% complete, approximately ${remainingComparisons} decisions remaining`}
          />
        </div>
        <div className="sort-tools">
          <Button
            variant="ghost"
            size="sm"
            onClick={undo}
            disabled={!history.length}
          >
            <RotateCcw aria-hidden="true" /> Undo
          </Button>
          <Button variant="outline" size="sm" onClick={() => saveProgress()}>
            <Save aria-hidden="true" /> Save
          </Button>
        </div>
      </header>

      <section className="battle-stage" aria-labelledby="battle-title">
        <div className="battle-heading">
          <p className="eyebrow">Head to head</p>
          <h1 id="battle-title">Which {titleKind} do you prefer?</h1>
        </div>

        <div className="battle-grid-wrap">
          <div className="battle-grid battle-grid-current">
            <div className="movie-choice-stack movie-choice-stack-left">
              <Button
                variant="outline"
                className="movie-choice movie-choice-left"
                onClick={() => choose('left')}
                aria-label={`Choose ${leftMovie.title}`}
              >
                <ChoiceContent key={leftMovie.id} movie={leftMovie} side="left" />
              </Button>
              <Button
                variant="ghost"
                className="unseen-movie-button"
                onClick={() => choose('unseen-left')}
                aria-label={`Mark ${leftMovie.title} as not seen`}
              >
                <EyeOff aria-hidden="true" /> Haven’t seen
                <span className="unseen-key">⇧H</span>
              </Button>
            </div>

            <div className="versus-mark" aria-hidden="true">
              <span>or</span>
            </div>

            <div className="movie-choice-stack movie-choice-stack-right">
              <Button
                variant="outline"
                className="movie-choice movie-choice-right"
                onClick={() => choose('right')}
                aria-label={`Choose ${rightMovie.title}`}
              >
                <ChoiceContent key={rightMovie.id} movie={rightMovie} side="right" />
              </Button>
              <Button
                variant="ghost"
                className="unseen-movie-button"
                onClick={() => choose('unseen-right')}
                aria-label={`Mark ${rightMovie.title} as not seen`}
              >
                <EyeOff aria-hidden="true" /> Haven’t seen
                <span className="unseen-key">⇧L</span>
              </Button>
            </div>
          </div>

          {battleTransition && (
            <div
              key={battleTransition.id}
              className={`battle-grid battle-grid-transition battle-transition-${battleTransition.choice}`}
              aria-hidden="true"
            >
              <div className="movie-choice transition-choice transition-left">
                <ChoiceContent movie={battleTransition.left} side="left" />
              </div>
              <div className="versus-mark">
                <span>or</span>
              </div>
              <div className="movie-choice transition-choice transition-right">
                <ChoiceContent movie={battleTransition.right} side="right" />
              </div>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          className="unseen-both-button"
          onClick={() => choose('unseen-both')}
        >
          <EyeOff aria-hidden="true" />
          Haven’t seen either
          <Kbd>K</Kbd>
        </Button>
      </section>

      <div className="mobile-sort-tools">
        <Button variant="ghost" onClick={undo} disabled={!history.length}>
          <RotateCcw aria-hidden="true" /> Undo
        </Button>
        <Button variant="ghost" onClick={() => saveProgress()}>
          <Save aria-hidden="true" /> Save
        </Button>
      </div>

      {notice && <output className="toast">{notice}</output>}
    </main>
  );
}
