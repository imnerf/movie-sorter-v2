import Image from 'next/image';
import { ArrowRight, Film, Star, Timer, Tv } from 'lucide-react';

import { ScreenRankingWordmark } from '@/app/components/screen-ranking-wordmark';
import { movies, personalListName, type Movie } from '@/app/data/movies';
import { popularListName, popularMovies } from '@/app/data/popular-movies';
import { television } from '@/app/data/television';
import { questionSeconds } from '@/app/screen-test/trivia-round';

const ASSET_PREFIX = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

function posters(pool: Movie[], titles: string[]) {
  return titles.map((title, index) => {
    const film = pool.find((item) => item.title === title) ?? pool[index];
    return film.poster.replace('/w500/', '/w342/');
  });
}

const games = [
  {
    mode: 'movies',
    title: popularListName,
    href: '/movies/fan-favorites/',
    images: posters(popularMovies, [
      'Interstellar',
      'Good Will Hunting',
      'The Shawshank Redemption',
    ]),
    icon: Film,
    label: `${popularMovies.length} films`,
    description: 'A mix of blockbusters, modern favorites, and classics you’ve probably seen.',
    action: 'Start ranking',
  },
  {
    mode: 'television',
    title: television.name,
    href: '/television',
    images: posters(television.items, ['Breaking Bad', 'The Sopranos', 'Succession']),
    icon: Tv,
    label: `${television.items.length} shows`,
    description: television.description,
    action: 'Start ranking',
  },
  {
    mode: 'quiz',
    title: 'Screen Test',
    href: '/screen-test',
    images: [`${ASSET_PREFIX}/brand/screen-test-crt.webp`],
    icon: Timer,
    label: 'Timed quiz',
    description: `Five film trivia questions. You get ${questionSeconds} seconds and one guess per question.`,
    action: 'Play trivia',
  },
  {
    mode: 'curated',
    title: personalListName,
    href: '/movies/nerfs-list',
    images: posters(movies, ['Parasite', 'The Grand Budapest Hotel', 'Whiplash']),
    icon: Star,
    label: `Curated · ${movies.length} films`,
    description: 'My personal picks, from international classics to recent favorites.',
    action: 'Start ranking',
  },
];

export default function ScreenRankingHome() {
  return (
    <main className="ranking-home">
      <header className="ranking-home-header">
        <a href={`${ASSET_PREFIX}/`} aria-label="Screen Ranking home">
          <ScreenRankingWordmark />
        </a>
        {process.env.NEXT_PUBLIC_SCREENRANKING_STAGING === '1' && (
          <a href={`${ASSET_PREFIX}/lab`}>Staging lab</a>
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
          <h1 id="home-title">What are you <em>playing?</em></h1>
          <p>Rank your favorite movies and shows, or put your film knowledge to the test.</p>
        </div>

        <nav className="sorter-shelf" aria-label="Screen Ranking games">
          {games.map(({ mode, title, href, images, icon: Icon, label, description, action }) => (
            <a
              key={mode}
              className={`sorter-tile sorter-tile--${mode}`}
              href={`${ASSET_PREFIX}${href}`}
            >
              <div className="sorter-art" aria-hidden="true">
                {images.map((src) => (
                  <div key={src} className="sorter-art-frame">
                    <Image src={src} alt="" fill unoptimized sizes="180px" />
                  </div>
                ))}
              </div>
              <span className="sorter-count">
                <Icon aria-hidden="true" /> {label}
              </span>
              <h2>{title}</h2>
              <p>{description}</p>
              <span className="sorter-cta">
                {action} <ArrowRight aria-hidden="true" />
              </span>
            </a>
          ))}
        </nav>
      </section>

      <footer className="ranking-home-footer">
        <span>Screen Ranking</span>
        <span className="ranking-tagline">Hundreds of matchups. Zero right answers.</span>
      </footer>
    </main>
  );
}
