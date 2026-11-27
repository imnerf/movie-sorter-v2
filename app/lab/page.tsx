import { notFound } from 'next/navigation';
import { TasteProfileLab } from './taste-profile-lab';

export default function LabPage() {
  if (
    process.env.NODE_ENV !== 'development' &&
    process.env.NEXT_PUBLIC_SCREENRANKING_STAGING !== '1'
  ) {
    notFound();
  }
  return <TasteProfileLab />;
}
