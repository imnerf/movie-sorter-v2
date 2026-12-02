import Image from 'next/image';
import { ArrowRight, Clapperboard, Film, Sparkles, Tv } from 'lucide-react';
import type { CSSProperties } from 'react';

import { ScreenRankingWordmark } from '@/app/components/screen-ranking-wordmark';
import { movieCatalog, movies, personalListName } from '@/app/data/movies';
import { popularListName, popularMovies } from '@/app/data/popular-movies';
import { television } from '@/app/data/television';
import { questionSeconds } from '@/app/screen-test/trivia-round';

const ASSET_PREFIX = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

type WallPoster = {
  title: string;
  poster: string;
};

const featuredTitles = [
  'Parasite',
  'Interstellar',
  'Oppenheimer',
  'Spider-Man: Into the Spider-Verse',
  'The Dark Knight',
  'The Grand Budapest Hotel',
  'Spirited Away',
  'The Shining',
  'The Godfather',
  'Blade Runner 2049',
  'Moonlight',
  '2001: A Space Odyssey',
  'Alien',
  'WALL·E',
  'Heat',
  'Mad Max: Fury Road',
  'Goodfellas',
  'Perfect Blue',
  'Pulp Fiction',
  'Dune',
  'The Lord of the Rings: The Fellowship of the Ring',
  'Princess Mononoke',
  'La La Land',
  'The Prestige',
];

const popularPosters: WallPoster[] = [
  {
    title: 'Star Wars',
    poster: 'https://image.tmdb.org/t/p/w342/6FfCtAuVAW8XJjZ7eWeLibRLWTw.jpg',
  },
  {
    title: 'Titanic',
    poster: 'https://image.tmdb.org/t/p/w342/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg',
  },
  {
    title: 'Jaws',
    poster: 'https://image.tmdb.org/t/p/w342/lxM6kqilAdpdhqUl2biYp5frUxE.jpg',
  },
  {
    title: 'Jurassic Park',
    poster: 'https://image.tmdb.org/t/p/w342/oU7Oq2kFAAlGqbU4VoAE36g4hoI.jpg',
  },
  {
    title: 'Rocky',
    poster: 'https://image.tmdb.org/t/p/w342/cqxg1CihGR5ge0i1wYXr4Rdeppu.jpg',
  },
  {
    title: 'Barbie',
    poster: 'https://image.tmdb.org/t/p/w342/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg',
  },
  {
    title: 'The Lion King',
    poster: 'https://image.tmdb.org/t/p/w342/sKCr78MXSLixwmZ8DyJLrpMsd15.jpg',
  },
  {
    title: 'Back to the Future',
    poster: 'https://image.tmdb.org/t/p/w342/fNOH9f1aA7XRTzl1sAOx9iF553Q.jpg',
  },
  {
    title: 'Raiders of the Lost Ark',
    poster: 'https://image.tmdb.org/t/p/w342/ceG9VzoRAVGwivFU403Wc3AHRys.jpg',
  },
  {
    title: 'The Avengers',
    poster: 'https://image.tmdb.org/t/p/w342/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg',
  },
  {
    title: 'The Wizard of Oz',
    poster: 'https://image.tmdb.org/t/p/w342/pfAZFD7I2hxW9HCChTuAzsdE6UX.jpg',
  },
  {
    title: 'Top Gun',
    poster: 'https://image.tmdb.org/t/p/w342/xUuHj3CgmZQ9P2cMaqQs4J0d4Zc.jpg',
  },
];

const existingPosters = featuredTitles.flatMap((title) => {
  const movie = movieCatalog.find((candidate) => candidate.title === title);
  if (!movie) return [];
  return [
    {
      title: movie.title,
      poster: movie.poster
        .replace('/t/p/original/', '/t/p/w342/')
        .replace('/t/p/w500/', '/t/p/w342/'),
    },
  ];
});

const wallPosters = [...existingPosters, ...popularPosters];
const posterRows = Array.from({ length: 4 }, (_, rowIndex) =>
  wallPosters.slice(rowIndex * 9, rowIndex * 9 + 9),
);

export default function ScreenRankingHome() {
  return (
    <main className="ranking-home">
      <div className="poster-wall" aria-hidden="true">
        {posterRows.map((row, rowIndex) => (
          <div
            className={`poster-ribbon poster-ribbon--${rowIndex % 2 === 0 ? 'left' : 'right'}`}
            style={{ '--row': rowIndex } as CSSProperties}
            key={rowIndex}
          >
            {row.map((movie) => (
              <div className="wall-poster" key={movie.title}>
                <Image
                  src={movie.poster}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 96px, 11vw"
                  unoptimized
                  priority={rowIndex < 2}
                />
              </div>
            ))}
          </div>
        ))}
        <div className="poster-wall-shade" />
      </div>

      <header className="ranking-home-header">
        <a href={`${ASSET_PREFIX}/`} aria-label="Screen Ranking home">
          <ScreenRankingWordmark />
        </a>
        {process.env.NEXT_PUBLIC_SCREENRANKING_STAGING === '1' && (
          <a href="/lab">Staging lab</a>
        )}
        <a
          href="https://github.com/imnerf/movie-sorter-v2"
          target="_blank"
          rel="noreferrer"
        >
          Source
        </a>
      </header>

      <section className="ranking-home-content" aria-labelledby="home-title">
        <div className="ranking-home-intro">
          <h1 id="home-title">What are you playing?</h1>
          <p>
            Rank your favorite movies and shows, or put your film knowledge to the test.
          </p>
        </div>

        <nav className="sorter-shelf" aria-label="Screen Ranking games">
          <a
            className="sorter-tile sorter-tile--active"
            href={`${ASSET_PREFIX}/movies/fan-favorites/`}
          >
            <div className="sorter-tile-topline">
              <span className="sorter-count">{popularMovies.length} films</span>
              <Sparkles aria-hidden="true" />
            </div>
            <div>
              <h2>{popularListName}</h2>
              <p>
                A mix of blockbusters, modern favorites, and classics you’ve
                probably seen.
              </p>
            </div>
            <span className="sorter-cta">
              Start ranking <ArrowRight aria-hidden="true" />
            </span>
          </a>

          <a
            className="sorter-tile sorter-tile--active"
            href={`${ASSET_PREFIX}/television`}
          >
            <div className="sorter-tile-topline">
              <span className="sorter-count">{television.items.length} shows</span>
              <Tv aria-hidden="true" />
            </div>
            <div>
              <h2>{television.name}</h2>
              <p>{television.description}</p>
            </div>
            <span className="sorter-cta">
              Start ranking <ArrowRight aria-hidden="true" />
            </span>
          </a>

          <a
            className="sorter-tile sorter-tile--active"
            href={`${ASSET_PREFIX}/screen-test`}
          >
            <div className="sorter-tile-topline">
              <span className="sorter-count">5 questions</span>
              <Clapperboard aria-hidden="true" />
            </div>
            <div>
              <h2>Screen Test</h2>
              <p>A timed film quiz with {questionSeconds} seconds to answer each question.</p>
            </div>
            <span className="sorter-cta">
              Play trivia <ArrowRight aria-hidden="true" />
            </span>
          </a>

          <a
            className="sorter-tile sorter-tile--active"
            href={`${ASSET_PREFIX}/movies/nerfs-list`}
          >
            <div className="sorter-tile-topline">
              <span className="sorter-count">{movies.length} films</span>
              <Film aria-hidden="true" />
            </div>
            <div>
              <h2>{personalListName}</h2>
              <p>
                A personal pool shaped by what I’ve seen and loved, from modern
                favorites to international landmarks and established classics.
              </p>
            </div>
            <span className="sorter-cta">
              Start ranking <ArrowRight aria-hidden="true" />
            </span>
          </a>
        </nav>
      </section>

      <footer className="ranking-home-footer">
        <span>Screen Ranking</span>
        <span>Hundreds of matchups. Zero right answers.</span>
      </footer>
    </main>
  );
}
