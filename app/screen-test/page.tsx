import type { Metadata } from 'next';
import { ScreenRankingWordmark } from '@/app/components/screen-ranking-wordmark';
import { ScreenTest } from './movie-trivia';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  title: 'Screen Test — Screen Ranking',
  description: 'Five film trivia questions. 25 seconds and one guess per question.',
  alternates: { canonical: '/screen-test' },
};

export default function ScreenTestPage() {
  return (
    <>
      <header className="site-header">
        <a href={`${basePath}/`} aria-label="Screen Ranking home"><ScreenRankingWordmark /></a>
      </header>
      <main className="lab-trivia">
        <ScreenTest />
      </main>
    </>
  );
}
