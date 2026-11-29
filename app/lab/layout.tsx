import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

export default function LabLayout({ children }: { children: ReactNode }) {
  if (
    process.env.NODE_ENV !== 'development' &&
    process.env.NEXT_PUBLIC_SCREENRANKING_STAGING !== '1'
  ) {
    notFound();
  }
  return children;
}
