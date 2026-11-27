import type { Movie } from '../app/data/movies';

type TmdbTitle = {
  id: number;
  title: string;
  original_title: string;
  release_date: string;
  poster_path: string | null;
};

type TmdbProvider = {
  provider_name: string;
  display_priority: number;
};

type TmdbAvailability = {
  link?: string;
  flatrate?: TmdbProvider[];
  free?: TmdbProvider[];
  ads?: TmdbProvider[];
  rent?: TmdbProvider[];
  buy?: TmdbProvider[];
};

type TmdbProviders = { results: Record<string, TmdbAvailability> };

type ProviderOffer = {
  label: 'Stream with a subscription' | 'Watch free' | 'Rent' | 'Buy';
  names: string[];
};

type MovieAvailability = {
  offer: ProviderOffer | null;
  link?: string;
};

export type WatchProvidersResponse = {
  country: string;
  movies: Record<string, MovieAvailability | null>;
};

const tmdbTitles: Record<string, string> = {
  'star-wars-a-new-hope-1977': 'Star Wars',
  'the-chungking-express': 'Chungking Express',
};

function normalize(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

async function tmdb<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`https://api.themoviedb.org/3${path}`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error('TMDB lookup failed');
  return response.json<T>();
}

async function fetchMovieProviders(movie: Movie, token: string) {
  const title = tmdbTitles[movie.id] ?? movie.title;
  const query = new URLSearchParams({ query: title, language: 'en-US' });
  const { results } = await tmdb<{ results: TmdbTitle[] }>(
    `/search/movie?${query}`,
    token,
  );
  const posterPath = movie.poster.slice(movie.poster.lastIndexOf('/'));
  const matchingPoster = results.filter(
    ({ poster_path }) => poster_path === posterPath,
  );
  const acceptedTitles = [title, movie.title].map(normalize);
  const matchingTitleAndYear = results.filter(
    (candidate) =>
      candidate.release_date?.startsWith(`${movie.year}-`) &&
      [candidate.title, candidate.original_title].some(
        (name) => acceptedTitles.includes(normalize(name)),
      ),
  );
  const match =
    matchingPoster.length === 1
      ? matchingPoster[0]
      : matchingTitleAndYear.length === 1
        ? matchingTitleAndYear[0]
        : null;
  if (!match || !Number.isSafeInteger(match.id)) return null;

  return tmdb<TmdbProviders>(`/movie/${match.id}/watch/providers`, token);
}

async function getMovieProviders(
  movie: Movie,
  token: string,
  request: Request,
  context: ExecutionContext,
) {
  const cacheKey = new URL('/api/watch-providers', request.url);
  cacheKey.searchParams.set('cached', movie.id);
  cacheKey.searchParams.set('year', String(movie.year));
  const cache = await caches.open('screen-ranking-watch-providers').catch(() => undefined);
  const cached = await cache?.match(cacheKey).catch(() => undefined);
  if (cached) return cached.json<TmdbProviders>();

  const providers = await fetchMovieProviders(movie, token);
  if (cache && providers) {
    context.waitUntil(
      cache.put(
        cacheKey,
        Response.json(providers, {
          headers: { 'cache-control': 'public, max-age=21600' },
        }),
      ).catch(() => {}),
    );
  }
  return providers;
}

function summarize(availability?: TmdbAvailability): MovieAvailability {
  const groups: [ProviderOffer['label'], TmdbProvider[]][] = [
    ['Stream with a subscription', availability?.flatrate ?? []],
    ['Watch free', [...(availability?.free ?? []), ...(availability?.ads ?? [])]],
    ['Rent', availability?.rent ?? []],
    ['Buy', availability?.buy ?? []],
  ];
  const group = groups.find(([, providers]) => providers.length > 0);
  const link = availability?.link;
  return {
    offer: group
      ? {
          label: group[0],
          names: [...new Set(
            group[1]
              .sort((a, b) => a.display_priority - b.display_priority)
              .map(({ provider_name }) => provider_name),
          )].slice(0, 3),
        }
      : null,
    link: link?.startsWith('https://www.themoviedb.org/movie/') ? link : undefined,
  };
}

export async function getWatchProviders(
  request: Request,
  context: ExecutionContext,
  movies: Movie[],
  token?: string,
): Promise<WatchProvidersResponse> {
  const detected = request.cf?.country;
  const country =
    typeof detected === 'string' && /^[A-Z]{2}$/.test(detected) && detected !== 'XX'
      ? detected
      : 'US';
  const entries = await Promise.all(
    movies.map(async (movie) => {
      const providers = token
        ? await getMovieProviders(movie, token, request, context).catch(() => null)
        : null;
      return [movie.id, providers ? summarize(providers.results[country]) : null] as const;
    }),
  );
  return { country, movies: Object.fromEntries(entries) };
}
