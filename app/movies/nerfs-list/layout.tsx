import type { Metadata } from 'next';
import { movies, personalListName } from '@/app/data/movies';

const description = `Rank Nerf’s personal pool of ${movies.length} modern favorites, international landmarks, and established classics through head-to-head choices.`;
const shareImage = '/social/og-nerfs-personal-list-v2.png';

export const metadata: Metadata = {
  title: `${personalListName} — Screen Ranking`,
  description,
  alternates: {
    canonical: '/movies/nerfs-list',
  },
  openGraph: {
    type: 'website',
    url: '/movies/nerfs-list',
    siteName: 'Screen Ranking',
    title: `${personalListName} — Screen Ranking`,
    description,
    images: [
      {
        url: shareImage,
        width: 1200,
        height: 630,
        alt: `${personalListName} — A Personal Canon.`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${personalListName} — Screen Ranking`,
    description,
    images: [shareImage],
  },
};

export default function NerfsListLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
