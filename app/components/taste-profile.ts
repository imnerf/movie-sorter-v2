import type { Movie } from '@/app/data/movies';

// Editorial groups for the two curated pools. Films can belong to several groups.
const tasteGroups = [
  {
    title: 'The Dad Cinema Guy',
    description:
      'They don’t make ’em like this anymore. You have opinions on the Navy and the Roman Empire and have served in neither.',
    theme: 'old-school action and historical epics',
    specific: true,
    movies:
      'Heat|Gladiator|Top Gun: Maverick|Saving Private Ryan|Die Hard|Raiders of the Lost Ark|Rocky|Terminator 2: Judgment Day',
  },
  {
    title: 'The Horror Head',
    description:
      'You have opinions on elevated horror, and your favorite scary movie is somehow “more of a thriller.”',
    theme: 'horror and dread',
    specific: true,
    movies:
      'The Shining|Hereditary|The Thing|Psycho|Alien|Midsommar|Get Out|Cure|Black Swan|The Silence of the Lambs',
  },
  {
    title: 'The Sci-Fi Purist',
    description:
      'You’ve explained Arrival’s timeline to someone who didn’t ask.',
    theme: 'science fiction',
    specific: true,
    movies:
      'Blade Runner 2049|Arrival|Interstellar|2001: A Space Odyssey|Dune|Dune: Part Two|The Matrix|Children of Men|Alien|Aliens|Terminator 2: Judgment Day|Inception|Back to the Future',
  },
  {
    title: 'The Nolan Stan',
    description:
      'IMAX 70mm if possible. A very long conversation about practical effects either way.',
    theme: 'Christopher Nolan films',
    specific: true,
    movies:
      'Memento|The Prestige|The Dark Knight|Inception|Interstellar|Dunkirk|Oppenheimer|The Odyssey',
  },
  {
    title: 'The A24 Disciple',
    description:
      'The tote bag was inevitable. Explaining Everything Everywhere All at Once through tears was optional.',
    theme: 'A24 releases',
    specific: true,
    movies:
      'Moonlight|Past Lives|Everything Everywhere All at Once|Aftersun|Hereditary|Midsommar|Uncut Gems|Minari|The Florida Project|Room|Sing Sing',
  },
  {
    title: 'The Old Hollywood Romantic',
    description:
      'They just had stars back then. You say “Cary Grant” like a prayer.',
    theme: 'classic Hollywood',
    specific: true,
    movies:
      "Casablanca|The Apartment|Singin' in the Rain|Rear Window|Vertigo|It's a Wonderful Life|12 Angry Men|Psycho|Lawrence of Arabia",
  },
  {
    title: 'The Anime Gateway Case',
    description:
      'It started with Spirited Away. Now you type “anime is a medium” in group chats.',
    theme: 'Japanese animation',
    specific: true,
    movies: 'Spirited Away|Princess Mononoke|Perfect Blue',
  },
  {
    title: 'The Director’s Cut',
    description:
      'You’d recognize your favorite directors from a five-second clip.',
    theme: 'distinctive filmmaking styles',
    movies:
      'The Grand Budapest Hotel|Fantastic Mr. Fox|Django Unchained|Once Upon a Time in Hollywood|Inglourious Basterds|Kill Bill: Vol. 1|After Hours|Goodfellas|One Battle After Another|There Will Be Blood|Phantom Thread|Boogie Nights|Magnolia|Do the Right Thing|Barbie',
  },
  {
    title: 'The Prestige Populist',
    description:
      'Give you a big screen, a big idea, and something to argue about on the drive home.',
    theme: 'ambitious blockbusters',
    movies:
      'Interstellar|Dune|Dune: Part Two|Oppenheimer|The Dark Knight|Inception|Blade Runner 2049|Dunkirk|Mad Max: Fury Road|Gladiator|The Odyssey|Top Gun: Maverick|Jurassic Park|Jaws|Titanic|Terminator 2: Judgment Day|The Matrix|Avengers: Infinity War|Star Wars: A New Hope|The Empire Strikes Back|Raiders of the Lost Ark|Die Hard|Aliens|Children of Men|Harry Potter and the Prisoner of Azkaban|The Lord of the Rings: The Fellowship of the Ring|The Lord of the Rings: The Two Towers|The Lord of the Rings: The Return of the King',
  },
  {
    title: 'The Midnight Programmer',
    description:
      'Your favorite movies are the ones nobody wants to walk home alone after.',
    theme: 'slow-building dread',
    movies:
      'The Shining|The Silence of the Lambs|Psycho|Perfect Blue|Alien|The Thing|Cure|Get Out|Midsommar|Hereditary|Black Swan|American Psycho|Red Rooms|Eyes Wide Shut|Mulholland Drive|Coraline|Se7en|Prisoners|Donnie Darko|Shutter Island|Zodiac',
  },
  {
    title: 'The Getaway Driver',
    description:
      'You like a good plan, a bad decision, and at least one person who should have walked away.',
    theme: 'crime and moral fallout',
    movies:
      "The Godfather|The Godfather Part II|Goodfellas|Heat|The Departed|City of God|Memories of Murder|Se7en|Prisoners|Zodiac|Fargo|The Usual Suspects|Reservoir Dogs|Pulp Fiction|Chinatown|High and Low|Dog Day Afternoon|No Country for Old Men|Uncut Gems|Le Trou|Scarface|Ocean's Eleven|Taxi Driver|Gone Girl|Kill Bill: Vol. 1|Joker|Oldboy",
  },
  {
    title: 'The Late-Night Theorist',
    description:
      'You consider rewinding the last ten minutes part of the movie.',
    theme: 'reality-bending storytelling',
    movies:
      'Memento|Inception|The Prestige|Interstellar|Arrival|2001: A Space Odyssey|The Matrix|Donnie Darko|Perfect Blue|Mulholland Drive|Being John Malkovich|Everything Everywhere All at Once|Eternal Sunshine of the Spotless Mind|Fight Club|Shutter Island|The Truman Show|Persona|Vertigo|Back to the Future|Scott Pilgrim vs. the World',
  },
  {
    title: 'The Repertory Regular',
    description:
      'You check the revival screenings before you check the new releases.',
    theme: 'classic cinema',
    movies:
      "Casablanca|12 Angry Men|It's a Wonderful Life|Singin' in the Rain|The Apartment|Rear Window|Vertigo|Psycho|The Seventh Seal|Persona|Autumn Sonata|High and Low|Le Trou|The Battle of Algiers|Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb|Lawrence of Arabia|Chinatown|Dog Day Afternoon|Taxi Driver|Apocalypse Now|Rocky|The Godfather|The Godfather Part II|Alien|Jaws|Star Wars: A New Hope|One Flew Over the Cuckoo's Nest",
  },
  {
    title: 'The Festival Hopper',
    description:
      'A subtitle track is usually a good sign, and you leave the festival with a longer watchlist than you arrived with.',
    theme: 'world cinema',
    movies:
      "Parasite|Spirited Away|Anatomy of a Fall|Perfect Blue|Oldboy|City of God|La Haine|Pan's Labyrinth|Memories of Murder|The Hunt|Incendies|Cure|Princess Mononoke|The Chungking Express|Autumn Sonata|The Seventh Seal|Persona|High and Low|Portrait of a Lady on Fire|Sentimental Value|The Battle of Algiers|Le Trou|All Quiet on the Western Front",
  },
  {
    title: 'The Soft Spot',
    description:
      'You remember the quiet scenes long after everyone else has started discussing the ending.',
    theme: 'intimate, character-driven stories',
    movies:
      "Aftersun|Past Lives|Moonlight|Manchester by the Sea|Paris, Texas|Portrait of a Lady on Fire|Minari|Sentimental Value|Sing Sing|The Florida Project|The Fabelmans|Phantom Thread|Magnolia|Good Will Hunting|Stand by Me|Dead Poets Society|Brokeback Mountain|Room|La La Land|Eternal Sunshine of the Spotless Mind|Autumn Sonata|The Apartment|It's a Wonderful Life|The Green Mile|The Shawshank Redemption|Forrest Gump|The Chungking Express|Casablanca",
  },
  {
    title: 'The Animation Defender',
    description:
      'You’ve probably had to explain, at least once, why animation is a medium.',
    theme: 'feature animation',
    movies:
      'Spider-Man: Into the Spider-Verse|Spider-Man: Across the Spider-Verse|Spirited Away|Princess Mononoke|Perfect Blue|WALL·E|Fantastic Mr. Fox|Coraline|The Incredibles|Ratatouille|Toy Story|The Lion King',
  },
  {
    title: 'The Pressure Cooker',
    description:
      'You like watching people pursue a goal well past the point where they should take a day off.',
    theme: 'obsession and high-stakes ambition',
    movies:
      'Whiplash|Black Swan|The Prestige|There Will Be Blood|The Social Network|The Wolf of Wall Street|Oppenheimer|Phantom Thread|Uncut Gems|Nightcrawler|Zodiac|Heat|The Dark Knight|The Departed|Argo|Red Rooms|Boogie Nights|Requiem for a Dream|Killers of the Flower Moon|A Few Good Men',
  },
  {
    title: 'The Front-Row Historian',
    description:
      'If the credits tell you what happened next, you’re looking it up before you’ve left your seat.',
    theme: 'history and conflict',
    movies:
      "Full Metal Jacket|Apocalypse Now|1917|Dunkirk|All Quiet on the Western Front|Saving Private Ryan|Schindler's List|The Battle of Algiers|12 Years a Slave|Oppenheimer|Argo|Killers of the Flower Moon|Inglourious Basterds|Gladiator|Lawrence of Arabia|Incendies|Do the Right Thing|La Haine",
  },
].map(({ movies, ...group }) => ({
  ...group,
  movies: new Set(movies.split('|')),
}));

export function buildTasteProfile(ranked: Movie[], unseen: Movie[]) {
  const favorites = ranked.slice(0, 10);
  if (favorites.length < 3) return null;

  const patterns = tasteGroups
    .map((group) => ({
      ...group,
      hits: favorites.filter((movie) => group.movies.has(movie.title)),
      score: favorites.reduce(
        (total, movie, index) =>
          total + (group.movies.has(movie.title) ? 10 - index : 0),
        0,
      ),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        favorites.indexOf(a.hits[0]) - favorites.indexOf(b.hits[0]) ||
        a.title.localeCompare(b.title),
    );

  const eligible = patterns.filter(
    ({ hits, score, specific }) =>
      hits.length >= 3 &&
      score >= 18 &&
      hits.filter((movie) => favorites.indexOf(movie) < 5).length >=
        (specific ? 2 : 1),
  );
  // Prefer a specific title when its evidence is close to the strongest pattern.
  const lead =
    eligible.find(
      ({ specific, score }) => specific && score >= eligible[0].score - 7,
    ) ?? eligible[0];
  const rankedIds = new Set(ranked.map(({ id }) => id));
  const picks = unseen
    .flatMap((movie) => {
      if (rankedIds.has(movie.id)) return [];
      const topLink = patterns.find(
        ({ movies, hits, score }) =>
          movies.has(movie.title) &&
          hits.length >= 2 &&
          score >= 14 &&
          favorites.indexOf(hits[0]) < 5,
      );
      if (!topLink) return [];

      return [
        {
          movie,
          theme: topLink.theme,
          favorites: topLink.hits.slice(0, 2).map(({ title }) => title),
          score: topLink.score,
        },
      ];
    })
    .sort(
      (a, b) => b.score - a.score || a.movie.title.localeCompare(b.movie.title),
    )
    .slice(0, 3);

  return {
    title: lead?.title ?? 'The Genre-Hopper',
    description:
      lead?.description ??
      'Your favorites take the scenic route. A good movie can come from anywhere on the shelf.',
    evidence: (lead?.hits ?? favorites).slice(0, 3).map(({ title }) => title),
    picks,
  };
}
