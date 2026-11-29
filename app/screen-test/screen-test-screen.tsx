'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { ScreenRankingWordmark } from '@/app/components/screen-ranking-wordmark';
import { ScreenTest } from './movie-trivia';
import styles from './screen-test-screen.module.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const desktopArtwork = `${basePath}/brand/screen-test-crt.webp`;
const mobileArtwork = `${basePath}/brand/screen-test-crt-mobile.webp`;
const artwork = {
  '--crt-desktop-artwork': `url("${desktopArtwork}")`,
  '--crt-mobile-artwork': `url("${mobileArtwork}")`,
} as CSSProperties;

const monitors = [
  styles.colorSignal,
  styles.snowSignal,
  styles.scopeSignal,
  styles.filmSignal,
  styles.leftDetailSignal,
  styles.rightDetailSignal,
];

const dustMotes = Array.from({ length: 36 }, (_, index) => ({
  left: `${5 + ((index * 47) % 91)}%`,
  top: `${12 + ((index * 31) % 74)}%`,
  '--dust-size': `${index % 7 === 0 ? 3 : 1 + (index % 3) * 0.5}px`,
  '--dust-opacity': (index % 7 === 0 ? 0.57 : 0.21 + (index % 4) * 0.08).toFixed(2),
  '--dust-drift': `${((index % 5) - 2) * 12 + 8}px`,
  '--dust-duration': `${9 + (index % 7) * 1.8}s`,
  '--dust-offset': `${-(index % 13) * 1.1}s`,
} as CSSProperties));

function pickMonitors() {
  const roll = Math.random();
  if (roll < 0.2) return monitors;

  const count = roll < 0.7 ? 1 : 2 + Math.floor(Math.random() * 2);
  const available = [...monitors];
  return Array.from({ length: count }, () => {
    const index = Math.floor(Math.random() * available.length);
    return available.splice(index, 1)[0];
  });
}

function CrtInterference({ paused }: { paused: boolean }) {
  const [burst, setBurst] = useState<{ id: number; screens: string[]; duration: number }>();

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let timer: number;
    let id = 0;

    function schedule(delay: number) {
      timer = window.setTimeout(() => {
        setBurst({ id: ++id, screens: pickMonitors(), duration: 420 + Math.random() * 220 });
        schedule(2200 + Math.random() * 3200);
      }, delay);
    }

    function sync() {
      window.clearTimeout(timer);
      setBurst(undefined);
      if (!paused && !document.hidden && motion.matches) {
        schedule(1000 + Math.random() * 1150);
      }
    }

    sync();
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused]);

  if (paused || !burst) return null;
  return burst.screens.map((monitor) => (
    <span
      key={`${burst.id}-${monitor}`}
      className={`${styles.interference} ${monitor}`}
      style={{ '--crt-burst-duration': `${burst.duration}ms` } as CSSProperties}
    />
  ));
}

export function ScreenTestScreen({ stagingLab = false }: { stagingLab?: boolean }) {
  const [motionPaused, setMotionPaused] = useState(false);
  return (
    <div className={styles.screen}>
      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.booth} style={artwork}>
          <picture>
            <source
              media="(max-width: 47.99rem) and (orientation: portrait)"
              srcSet={mobileArtwork}
            />
            <img src={desktopArtwork} alt="" fetchPriority="high" />
          </picture>
          <CrtInterference paused={motionPaused} />
          <div className={styles.lightSpill} />
        </div>
        <div className={styles.dust}>
          {dustMotes.map((mote, index) => (
            <span className={styles.dustMote} style={mote} key={index} />
          ))}
        </div>
      </div>
      <header className="site-header">
        <a
          href={stagingLab ? '/lab' : `${basePath}/`}
          aria-label={stagingLab ? 'Back to staging lab' : 'Screen Ranking home'}
        >
          <ScreenRankingWordmark />
        </a>
        <div className={styles.controls}>
          <label className={styles.motionControl} title="Pause or resume background motion">
            <input
              className={styles.motionPause}
              type="checkbox"
              aria-label="Pause background motion"
              checked={motionPaused}
              onChange={(event) => setMotionPaused(event.target.checked)}
            />
            <span aria-hidden="true" />
          </label>
          {stagingLab && <a className="header-link" href="/lab">Staging lab</a>}
        </div>
      </header>
      <main className="lab-trivia">
        <ScreenTest />
      </main>
    </div>
  );
}
