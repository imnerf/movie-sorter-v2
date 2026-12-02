import type { Metadata } from 'next';
import { popularListName, popularMovies } from '@/app/data/popular-movies';

const title = `${popularListName} — Screen Ranking`;
const description = `Rank ${popularMovies.length} movies through head-to-head choices, from blockbusters and modern favorites to familiar classics.`;
const shareImage = '/social/og-home-v2.png';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/movies/fan-favorites',
  },
  openGraph: {
    type: 'website',
    url: '/movies/fan-favorites',
    siteName: 'Screen Ranking',
    title,
    description,
    images: [
      {
        url: shareImage,
        width: 1200,
        height: 630,
        alt: 'Screen Ranking — Make the List Yours',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [shareImage],
  },
};

export default function FanFavoritesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
