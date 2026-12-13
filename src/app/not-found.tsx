import type { Metadata } from 'next';
import { BackBar } from '@/components/back-bar';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false }
};

export default function NotFound() {
  return (
    <div className="reading-column py-16">
      <BackBar />
      <h1 className="font-heading text-[32px] leading-[1.15] font-[620] tracking-[-0.025em] text-[var(--text-heading)] sm:text-[36px]">
        Page not found.
      </h1>
      <p className="mt-2 text-[15px] text-[var(--text-nav)]">
        The link may have moved or no longer exists.
      </p>
    </div>
  );
}
