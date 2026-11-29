import type { Metadata } from 'next';
import { MovieSorter } from '@/app/components/movie-sorter';
import { television } from '@/app/data/television';

export const metadata: Metadata = {
  title: 'Television — Screen Ranking',
  description: 'Rank 55 TV series through head-to-head choices, from The Sopranos to Severance.',
  alternates: { canonical: '/television' },
};

export default function TelevisionPage() {
  return (
    <MovieSorter
      movies={television.items}
      sorterId="television"
      saveKey={television.saveKey}
      dataVersion={television.dataVersion}
      listLabel={television.name}
      titleKind={television.kind}
      heroImages={television.heroImages}
    />
  );
}
