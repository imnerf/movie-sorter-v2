import type { Metadata } from 'next';
import { ScreenTestScreen } from './screen-test-screen';

export const metadata: Metadata = {
  title: 'Screen Test — Screen Ranking',
  description: 'Five film trivia questions. 25 seconds and one guess per question.',
  alternates: { canonical: '/screen-test' },
};

export default function ScreenTestPage() {
  return <ScreenTestScreen />;
}
