import { ScreenRankingWordmark } from '@/app/components/screen-ranking-wordmark';
import { questionSeconds } from '@/app/screen-test/trivia-round';
import { previewLists } from './preview-lists';
import { TasteProfileLab } from './taste-profile-lab';

export default function LabPage() {
  return (
    <>
      <header className="site-header">
        <a href="/" aria-label="Screen Ranking home"><ScreenRankingWordmark /></a>
      </header>
      <section className="lab-hub" aria-labelledby="lab-title">
        <h1 id="lab-title">Staging lab</h1>
        <nav className="lab-games" aria-label="Staging games">
          <a href="/lab/trivia">
            <h2>Screen Test</h2>
            <p>Five film trivia questions. {questionSeconds} seconds per answer.</p>
          </a>
          {Object.entries(previewLists).map(([slug, list]) => (
            <a key={slug} href={`/lab/${slug}`}>
              <h2>{list.name}</h2>
              <p>{list.items.length} {list.kind}s · {list.description}</p>
            </a>
          ))}
        </nav>
      </section>
      <TasteProfileLab />
    </>
  );
}
