import { movieCatalog } from '@/app/data/movies';
import { popularMovies } from '@/app/data/popular-movies';
import { previewLists } from '@/app/lab/preview-lists';

export type Answer = { title: string; year?: number; aliases?: readonly string[] };
export type Question = {
  kind: 'movie' | 'person';
  prompt: string;
  answers: readonly Answer[];
  explanation: string;
};

export function answerKey({ title, year }: Answer) {
  return year === undefined ? title : `${title}|${year}`;
}

export function answerLabel({ title, year }: Answer) {
  return year === undefined ? title : `${title} (${year})`;
}

export function normalizeTitle(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '');
}

const film = (title: string, year: number, ...aliases: string[]): Answer => ({ title, year, aliases });
const person = (title: string): Answer => ({ title });

const originalBestPictureQuestion: Question = {
  kind: 'movie',
  prompt: 'Which 2006 film won Best Picture at the 2007 Oscars?',
  answers: [film('The Departed', 2006)],
  explanation: 'The film also earned Martin Scorsese his first Oscar for directing.',
};

const expandedBestPictureQuestion: Question = {
  kind: 'movie',
  prompt: 'Name a film that won Best Picture at an Oscars ceremony from 2000 through 2010.',
  answers: [
    film('American Beauty', 1999),
    film('Gladiator', 2000),
    film('A Beautiful Mind', 2001),
    film('Chicago', 2002),
    film('The Lord of the Rings: The Return of the King', 2003, 'Return of the King'),
    film('Million Dollar Baby', 2004),
    film('Crash', 2005),
    film('The Departed', 2006),
    film('No Country for Old Men', 2007),
    film('Slumdog Millionaire', 2008),
    film('The Hurt Locker', 2008, 'The Hurt Locker 2009', 'Hurt Locker 2009'),
  ],
  explanation: 'The range refers to the ceremony years. American Beauty won in 2000 and The Hurt Locker won in 2010.',
};

// Append new editions to preserve the published edition numbers.
const editions = {
  '2026-11-27': [
    {
      kind: 'person',
      prompt: 'Name an actor who played James Bond in the main 007 film series.',
      answers: ['Sean Connery', 'George Lazenby', 'Roger Moore', 'Timothy Dalton', 'Pierce Brosnan', 'Daniel Craig'].map(person),
      explanation: 'Six actors have played James Bond in the main 007 film series.',
    },
    expandedBestPictureQuestion,
    {
      kind: 'movie',
      prompt: 'Name a feature film directed by Christopher Nolan that features both Tom Hardy and Cillian Murphy.',
      answers: [
        film('Inception', 2010),
        film('The Dark Knight Rises', 2012),
        film('Dunkirk', 2017),
      ],
      explanation: 'They appeared together in three Nolan films, including The Dark Knight Rises, where Hardy plays Bane and Murphy returns as Scarecrow.',
    },
    {
      kind: 'movie',
      prompt: 'As of November 2026, name a fully animated film that has grossed over $1 billion worldwide.',
      answers: [
        film('Toy Story 3', 2010), film('Frozen', 2013), film('Minions', 2015),
        film('Finding Dory', 2016), film('Zootopia', 2016, 'Zootropolis'),
        film('Despicable Me 3', 2017), film('Incredibles 2', 2018),
        film('Toy Story 4', 2019), film('Frozen II', 2019, 'Frozen 2'),
        film('The Lion King', 2019),
        film('The Super Mario Bros. Movie', 2023, 'Super Mario Bros Movie'),
        film('Inside Out 2', 2024), film('Moana 2', 2024),
        film('Ne Zha 2', 2025), film('Zootopia 2', 2025, 'Zootropolis 2'),
        film('The Super Mario Galaxy Movie', 2026, 'Super Mario Galaxy Movie'),
        film('Toy Story 5', 2026),
      ],
      explanation: 'The 2019 Lion King counts as photoreal animation.',
    },
    {
      kind: 'movie',
      prompt: 'Name a film that swept the “Big Five” Oscars: Picture, Director, Actor, Actress, and Screenplay.',
      answers: [
        film('It Happened One Night', 1934),
        film("One Flew Over the Cuckoo’s Nest", 1975),
        film('The Silence of the Lambs', 1991),
      ],
      explanation: 'Only three films had won all five categories through the 2026 ceremony.',
    },
  ],
  '2026-12-04': [
    {
      kind: 'person',
      prompt: 'Name an actor who played Willy Wonka in a live-action theatrical feature.',
      answers: ['Gene Wilder', 'Johnny Depp', 'Timothée Chalamet'].map(person),
      explanation: 'Wilder played Wonka in 1971, Depp in 2005, and Chalamet in 2023.',
    },
    {
      kind: 'movie',
      prompt: 'Name a film directed by Paul Thomas Anderson and featuring Daniel Day-Lewis.',
      answers: [film('There Will Be Blood', 2007), film('Phantom Thread', 2017)],
      explanation: 'Day-Lewis played oilman Daniel Plainview and dressmaker Reynolds Woodcock.',
    },
    {
      kind: 'person',
      prompt: 'Name a woman who won the directing Oscar through the 2026 ceremony.',
      answers: ['Kathryn Bigelow', 'Chloé Zhao', 'Jane Campion'].map(person),
      explanation: 'They won for The Hurt Locker, Nomadland, and The Power of the Dog, respectively.',
    },
    {
      kind: 'movie',
      prompt: 'Name a film that won 11 Oscars through the 2026 ceremony.',
      answers: [
        film('Ben-Hur', 1959), film('Titanic', 1997),
        film('The Lord of the Rings: The Return of the King', 2003, 'Return of the King'),
      ],
      explanation: 'All three also won Best Picture.',
    },
    {
      kind: 'movie',
      prompt: 'Name a live-action feature directed by Steven Spielberg and starring Tom Hanks.',
      answers: [
        film('Saving Private Ryan', 1998), film('Catch Me If You Can', 2002),
        film('The Terminal', 2004), film('Bridge of Spies', 2015), film('The Post', 2017),
      ],
      explanation: 'Spielberg and Hanks first teamed up on Saving Private Ryan.',
    },
  ],
} satisfies Readonly<Record<string, readonly Question[]>>;

// Switch to a different edition ID when its questions are ready to release.
export const activeEdition: keyof typeof editions = '2026-11-27';
export const activeEditionNumber = Object.keys(editions).indexOf(activeEdition) + 1;
export const activeQuestions: readonly Question[] = editions[activeEdition];
export const originalQuestions = activeQuestions.map((question) =>
  question === expandedBestPictureQuestion ? originalBestPictureQuestion : question,
);

const questions = Object.values(editions).flat();
const collect = (answers: readonly Answer[]) => [...new Map(answers.map((answer) => [
  normalizeTitle(answerKey(answer)), answer,
] as const)).values()];

export const catalog = {
  movie: collect([
    ...[...movieCatalog, ...popularMovies, ...previewLists.pixar.items, ...previewLists.ghibli.items]
      .map(({ title, year }) => film(title, year)),
    ...questions.filter((question) => question.kind === 'movie').flatMap((question) => question.answers),
  ]),
  person: collect([
    ...['David Niven', 'George Clooney', 'Henry Cavill', 'Christopher Nolan', 'Greta Gerwig']
      .map(person),
    ...questions.filter((question) => question.kind === 'person').flatMap((question) => question.answers),
  ]),
};
