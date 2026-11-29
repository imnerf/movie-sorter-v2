import type { Metadata } from 'next';
import { popularMovies } from '@/app/data/popular-movies';

const description = `Rank ${popularMovies.length} modern favorites, blockbusters, enduring classics, and widely loved movies through head-to-head choices.`;
const shareImage = '/social/og-fan-favorites-v3.png';

export const metadata: Metadata = {
  title: 'Fan Favorites — Screen Ranking',
  description,
  alternates: {
    canonical: '/movies/fan-favorites',
  },
  openGraph: {
    type: 'website',
    url: '/movies/fan-favorites',
    siteName: 'Screen Ranking',
    title: 'Fan Favorites — Screen Ranking',
    description,
    images: [
      {
        url: shareImage,
        width: 1200,
        height: 630,
        alt: 'Fan Favorites — Head to Head. One Ranking.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fan Favorites — Screen Ranking',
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
