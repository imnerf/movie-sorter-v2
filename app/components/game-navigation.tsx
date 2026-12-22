import { ArrowLeft } from 'lucide-react';
import { ScreenRankingWordmark } from './screen-ranking-wordmark';

export function GameNavigation({ mode, preview = false }: {
  mode: string;
  preview?: boolean;
}) {
  const home = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  return (
    <nav className="game-navigation" aria-label="Game navigation">
      <a className="wordmark" href={`${home}/`} aria-label="Screen Ranking home">
        <ScreenRankingWordmark />
      </a>
      <a className="header-link" href={preview ? '/lab' : `${home}/`}>
        <ArrowLeft aria-hidden="true" /> {preview ? 'Staging lab' : 'Home'}
      </a>
      <span className="mode-name" aria-current="page">{mode}</span>
    </nav>
  );
}
