'use client';

import { useState } from 'react';
import { MovieSorter } from '@/app/components/movie-sorter';
import { movies, personalListName } from '@/app/data/movies';
import { popularListName, popularMovies } from '@/app/data/popular-movies';

const presets: {
  label: string;
  ranked: string[];
  unseen: string[];
  fullRanking?: boolean;
  personal?: boolean;
}[] = [
  {
    label: 'Blockbusters · full ranking',
    fullRanking: true,
    ranked: [
      'Interstellar',
      'Dune: Part Two',
      'Inception',
      'Oppenheimer',
      'The Dark Knight',
      'Gladiator',
      'Jurassic Park',
      'Heat',
      'The Godfather',
      'The Truman Show',
    ],
    unseen: [
      'Mad Max: Fury Road',
      'Arrival',
      'The Matrix',
      'The Green Mile',
      'Moonlight',
    ],
  },
  {
    label: 'Dad Cinema Guy',
    ranked: [
      'Heat',
      'Gladiator',
      'Top Gun: Maverick',
      'Saving Private Ryan',
      'Die Hard',
    ],
    unseen: ['Raiders of the Lost Ark', 'Rocky', 'Casablanca'],
  },
  {
    label: 'Horror Head',
    ranked: ['The Shining', 'Hereditary', 'The Thing', 'Psycho', 'Alien'],
    unseen: ['Get Out', 'The Silence of the Lambs', 'Superbad'],
  },
  {
    label: 'Sci-Fi Purist over Nolan',
    ranked: [
      'Arrival',
      'Blade Runner 2049',
      'Interstellar',
      'The Matrix',
      'Inception',
    ],
    unseen: ['Dune: Part Two', 'Alien', 'Casablanca'],
  },
  {
    label: 'Nolan Stan over sci-fi',
    ranked: [
      'Oppenheimer',
      'Inception',
      'Interstellar',
      'The Dark Knight',
      'The Social Network',
    ],
    unseen: ['Arrival', 'Blade Runner 2049', 'Rocky'],
  },
  {
    label: 'A24 Disciple',
    personal: true,
    ranked: [
      'Moonlight',
      'Hereditary',
      'Everything Everywhere All at Once',
      'Past Lives',
      'The Florida Project',
    ],
    unseen: ['Aftersun', 'Room', 'Mad Max: Fury Road'],
  },
  {
    label: 'Old Hollywood Romantic',
    personal: true,
    ranked: [
      'The Apartment',
      'Lawrence of Arabia',
      'Rear Window',
      'Vertigo',
      'Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb',
    ],
    unseen: ['12 Angry Men', 'Psycho', 'Arrival'],
  },
  {
    label: 'Anime Gateway Case',
    personal: true,
    ranked: [
      'Spirited Away',
      'Princess Mononoke',
      'Perfect Blue',
      'Parasite',
      'WALL·E',
    ],
    unseen: ['Fantastic Mr. Fox', 'Cure', 'Inception'],
  },
  {
    label: 'Crime · one pick',
    ranked: [
      'The Godfather',
      'Goodfellas',
      'The Departed',
      'Pulp Fiction',
      'Se7en',
    ],
    unseen: [
      'Heat',
      'Toy Story',
      'La La Land',
      'Dead Poets Society',
      'Jurassic Park',
    ],
  },
  {
    label: 'Animation Defender · one anime favorite',
    ranked: [
      'Spirited Away',
      'Toy Story',
      'WALL·E',
      'The Incredibles',
      'Fantastic Mr. Fox',
    ],
    unseen: ['Ratatouille', 'The Lion King', 'Saving Private Ryan'],
  },
  {
    label: 'Mixed favorites · no strong match',
    ranked: ['Whiplash', 'Toy Story', 'Casablanca', 'The Truman Show', 'Parasite'],
    unseen: ['Avengers: Endgame'],
  },
  {
    label: 'Too few watched movies',
    ranked: ['Heat', 'Goodfellas'],
    unseen: ['The Departed', 'Pulp Fiction', 'Rocky'],
  },
];

export function TasteProfileLab() {
  const [presetIndex, setPresetIndex] = useState(0);
  const { ranked, unseen, fullRanking, personal } = presets[presetIndex];
  const pool = personal ? movies : popularMovies;
  const idsFor = (titles: string[]) =>
    titles.map((title) => {
      const movie = pool.find((entry) => entry.title === title);
      if (!movie) throw new Error(`Unknown sample title: ${title}`);
      return movie.id;
    });
  const rankedIds = idsFor(ranked);
  const unseenIds = idsFor(unseen);
  const remainingIds = fullRanking
    ? pool
        .filter(({ id }) => !rankedIds.includes(id) && !unseenIds.includes(id))
        .map(({ id }) => id)
    : [];

  return (
    <>
      <div className="taste-lab-controls">
        <label htmlFor="taste-lab-sample">Sample ranking</label>
        <select
          id="taste-lab-sample"
          value={presetIndex}
          onChange={(event) => setPresetIndex(Number(event.target.value))}
        >
          {presets.map(({ label }, index) => (
            <option key={label} value={index}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <MovieSorter
        key={presetIndex}
        movies={pool}
        sorterId={personal ? 'nerfs-movie-list' : 'fan-favorites'}
        saveKey="screen-ranking-lab"
        dataVersion="lab"
        listLabel="Results preview"
        shareListName={personal ? personalListName : popularListName}
        heroImages={{ left: '', right: '' }}
        sampleResult={{
          result: [...rankedIds, ...remainingIds],
          unseen: unseenIds,
          decisions: fullRanking ? 428 : 18,
        }}
      />
    </>
  );
}
