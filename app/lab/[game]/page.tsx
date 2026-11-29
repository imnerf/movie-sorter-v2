import { notFound } from 'next/navigation';
import { MovieSorter } from '@/app/components/movie-sorter';
import { television } from '@/app/data/television';
import { previewLists } from '../preview-lists';

export function generateStaticParams() {
  if (
    process.env.NODE_ENV !== 'development' &&
    process.env.NEXT_PUBLIC_SCREENRANKING_STAGING !== '1'
  ) return [];
  return Object.keys(previewLists).map((game) => ({ game }));
}

export default async function PreviewSorterPage({
  params,
}: {
  params: Promise<{ game: string }>;
}) {
  const { game } = await params;
  const list = Object.hasOwn(previewLists, game)
    ? previewLists[game as keyof typeof previewLists]
    : null;
  if (!list) notFound();

  return (
    <MovieSorter
      movies={list.items}
      sorterId={game}
      saveKey={game === 'television' ? television.saveKey : `screen-ranking-preview-${game}-progress`}
      dataVersion={game === 'television' ? television.dataVersion : 'preview-1'}
      listLabel={list.name}
      heroImages={list.heroImages}
      titleKind={list.kind}
      preview
    />
  );
}
