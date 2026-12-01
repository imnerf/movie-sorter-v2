import type { Metadata } from 'next';
import { ScreenTestScreen } from './screen-test-screen';
import { questionSeconds } from './trivia-round';

export const metadata: Metadata = {
  title: 'Screen Test — Screen Ranking',
  description: `Five film trivia questions. ${questionSeconds} seconds and one guess per question.`,
  alternates: { canonical: '/screen-test' },
};

export default function ScreenTestPage() {
  return <ScreenTestScreen />;
}
