import type { Metadata } from 'next';
import Link from 'next/link';
import { BackBar } from '@/components/back-bar';
import { CopyEmailButton } from '@/components/copy-email-button';
import { StaticRedirect } from '@/components/static-redirect';
import { profile } from '@/content/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Get in touch with ${profile.name}.`,
  alternates: { canonical: '/' },
  robots: { index: false, follow: true }
};

export default function LegacyContactRedirectPage() {
  return (
    <div className="reading-column py-16">
      <meta httpEquiv="refresh" content="0;url=/" />
      <StaticRedirect to="/" />
      <BackBar />
      <h1 className="font-heading text-[28px] leading-[1.2] font-[620] tracking-[-0.025em] text-[var(--text-heading)]">
        Redirecting to home…
      </h1>
      <p className="mt-2 text-[15px] text-[var(--text-secondary)]">
        Contact details are now on the{' '}
        <Link href="/" className="soft-link text-[var(--text-heading)]">
          home page
        </Link>
        .
      </p>
      <div className="mt-6">
        <CopyEmailButton email={profile.email} />
      </div>
    </div>
  );
}
