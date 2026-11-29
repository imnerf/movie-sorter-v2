import { ScreenRankingWordmark } from '@/app/components/screen-ranking-wordmark';
import { ScreenTest } from '@/app/screen-test/movie-trivia';

export const metadata = { title: 'Screen Test · Screen Ranking' };

export default function ScreenTestPage() {
  return (
    <>
      <header className="site-header">
        <a href="/lab" aria-label="Back to staging lab"><ScreenRankingWordmark /></a>
        <a className="header-link" href="/lab">Staging lab</a>
      </header>
      <main className="lab-trivia">
        <ScreenTest />
      </main>
    </>
  );
}
