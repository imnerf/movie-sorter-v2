import type { Metadata } from 'next';
import { personalListName } from '@/app/data/movies';

export const metadata: Metadata = {
  title: `${personalListName} — Screen Ranking`,
  description:
    'Rank Nerf’s personal pool of 130 modern favorites, international landmarks, and established classics through head-to-head choices.',
  alternates: {
    canonical: '/movies/nerfs-list',
  },
  openGraph: {
    type: 'website',
    url: '/movies/nerfs-list',
    siteName: 'Screen Ranking',
    title: `${personalListName} — Screen Ranking`,
    description:
      'Rank Nerf’s personal pool of 130 modern favorites, international landmarks, and established classics through head-to-head choices.',
    images: [
      {
        url: '/social/og-nerfs-personal-list.png',
        width: 1200,
        height: 630,
        alt: `${personalListName} — 130 Films. A Personal Canon.`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${personalListName} — Screen Ranking`,
    description:
      'Rank Nerf’s personal pool of 130 modern favorites, international landmarks, and established classics through head-to-head choices.',
    images: ['/social/og-nerfs-personal-list.png'],
  },
};

export default function NerfsListLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
