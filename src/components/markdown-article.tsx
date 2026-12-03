'use client';

import { useEffect, useRef } from 'react';

export function MarkdownArticle({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const timers = new Map<HTMLButtonElement, number>();

    function handleClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const button = target?.closest<HTMLButtonElement>('button[data-copy-code="true"]');
      if (!button) return;

      const block = button.closest('.code-block');
      const code = block?.querySelector('pre code')?.textContent ?? '';
      if (!code) return;

      navigator.clipboard
        ?.writeText(code)
        .then(() => {
          button.textContent = 'Copied';
          const prevTimer = timers.get(button);
          if (prevTimer) window.clearTimeout(prevTimer);
          const id = window.setTimeout(() => {
            button.textContent = 'Copy';
            timers.delete(button);
          }, 1600);
          timers.set(button, id);
        })
        .catch(() => {});
    }

    root.addEventListener('click', handleClick);
    return () => {
      root.removeEventListener('click', handleClick);
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="editorial-prose"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
