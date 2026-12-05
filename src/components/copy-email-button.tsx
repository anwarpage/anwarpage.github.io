'use client';

import { useEffect, useRef, useState } from 'react';

const RESET_DELAY_MS = 2000;

async function copyToClipboard(value: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to legacy textarea copy.
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    const ok = await copyToClipboard(email);
    if (!ok) return;

    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, RESET_DELAY_MS);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={email}
      aria-label={copied ? 'Email copied to clipboard' : `Copy email address ${email}`}
      className="tactile-btn inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 font-body text-[13.5px] font-medium text-[var(--accent-fg)] sm:h-auto sm:py-1.5 sm:text-[13px]"
    >
      <span className="relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`absolute transition-all duration-150 ${
            copied ? 'scale-75 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        </svg>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`absolute transition-all duration-150 ${
            copied ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>

      <span className="inline-grid grid-cols-1 grid-rows-1 text-left">
        <span
          aria-hidden={copied}
          className={`col-start-1 row-start-1 transition-opacity duration-150 ${
            copied ? 'opacity-0' : 'opacity-100'
          }`}
        >
          Copy email
        </span>
        <span
          aria-live="polite"
          className={`col-start-1 row-start-1 transition-opacity duration-150 ${
            copied ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {copied ? 'Copied!' : ''}
        </span>
      </span>
    </button>
  );
}
