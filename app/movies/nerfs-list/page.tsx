import { MovieSorter } from '@/app/components/movie-sorter';
import { movies, personalListName } from '@/app/data/movies';

export default function PersonalMovieSorterPage() {
  return (
    <MovieSorter
      movies={movies}
      sorterId="nerfs-movie-list"
      saveKey="movie-sorter-progress-v2"
      dataVersion="2026-11-29-personal-100"
      lastUpdated="November 29, 2026"
      listLabel={personalListName}
      heroImages={{
        left: 'https://image.tmdb.org/t/p/original/8NJpmxMewkXsBRiXRxZf5GmTXrv.jpg',
        right:
          'https://image.tmdb.org/t/p/original/3kSYSzZZX0L6iFRgKUmg6A0blfl.jpg',
      }}
    />
  );
}
