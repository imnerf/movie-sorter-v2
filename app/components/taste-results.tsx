'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { WatchProvidersResponse } from '@/lib/watch-providers';
import type { buildTasteProfile } from './taste-profile';

type TasteProfile = NonNullable<ReturnType<typeof buildTasteProfile>>;

export function TasteProfileCard({ profile }: { profile: TasteProfile }) {
  return (
    <section className="taste-profile" aria-labelledby="taste-profile-title">
      <p className="eyebrow">Your taste profile</p>
      <h2 id="taste-profile-title">{profile.title}</h2>
      <p>{profile.description}</p>
      <p className="taste-evidence">Based on {profile.evidence.join(' · ')}</p>
    </section>
  );
}

export function UnseenPicks({ picks }: { picks: TasteProfile['picks'] }) {
  const movieIds = picks.map(({ movie }) => movie.id).join(',');
  const [availability, setAvailability] = useState<{
    movieIds: string;
    data: WatchProvidersResponse;
  }>();

  useEffect(() => {
    if (!movieIds || process.env.NEXT_PUBLIC_BASE_PATH) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ movies: movieIds });
    fetch(`/api/watch-providers?${query}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const data: WatchProvidersResponse = await response.json();
        if (!controller.signal.aborted) setAvailability({ movieIds, data });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [movieIds]);

  if (!picks.length) return null;

  const data = availability?.movieIds === movieIds ? availability.data : undefined;
  const country = data?.country ?? 'US';
  const hasProviderData = data && Object.values(data.movies).some((movie) => movie !== null);
  const region = hasProviderData
    ? new Intl.DisplayNames(['en'], { type: 'region' }).of(country)
    : undefined;

  return (
    <section className="unseen-picks" aria-labelledby="unseen-picks-title">
      <h3 id="unseen-picks-title">Watch next</h3>
      <ul>
        {picks.map(({ movie, theme, favorites }) => {
          const options = data?.movies[movie.id];
          const search = new URLSearchParams({ q: movie.title });
          const justWatch = `https://www.justwatch.com/${country.toLowerCase()}/search?${search}`;
          return (
            <li key={movie.id}>
              <Image
                src={movie.poster}
                width={60}
                height={90}
                unoptimized
                alt=""
                loading="lazy"
              />
              <div>
                <h4>{movie.title}</h4>
                <p>
                  Like {favorites.join(' and ')}, it taps into {theme}.
                </p>
                <div className="watch-availability">
                  {options?.offer ? (
                    <p>
                      <strong>{options.offer.label}</strong>
                      {' · '}
                      {options.offer.names.join(', ')}
                    </p>
                  ) : options ? (
                    <p>No providers listed for this region.</p>
                  ) : null}
                  <a href={options?.link ?? justWatch} target="_blank" rel="noreferrer">
                    {options?.link ? 'See all watch options' : 'Check JustWatch'}
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {region && (
        <p className="watch-attribution">
          {region} availability via{' '}
          <a href={`https://www.justwatch.com/${country.toLowerCase()}`} target="_blank" rel="noreferrer">
            JustWatch
          </a>
        </p>
      )}
    </section>
  );
}
