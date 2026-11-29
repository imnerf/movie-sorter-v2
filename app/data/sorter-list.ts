import type { Movie } from "./movies";

export type Entry = readonly [tmdbId: number, year: number, title: string, posterPath: string, season?: number];

export function createSorterList(
  name: string,
  kind: 'movie' | 'show',
  description: string,
  entries: readonly Entry[],
  leftId: number,
  rightId: number,
) {
  const prefix = 'https://image.tmdb.org/t/p/w500';
  const poster = (id: number) => {
    const entry = entries.find(([tmdbId]) => tmdbId === id);
    if (!entry) throw new Error(`Missing hero poster for ${name}`);
    return prefix + entry[3];
  };
  const items: Movie[] = entries.map(([id, year, title, path, season]) => ({
    id: season === undefined ? `tmdb-${kind}-${id}` : `tmdb-${kind}-${id}-season-${season}`,
    year,
    title,
    poster: prefix + path,
  }));
  return { name, kind, description, items, heroImages: { left: poster(leftId), right: poster(rightId) } };
}
