'use client';

import { useEffect } from 'react';

export function StaticRedirect({ to }: { to: string }) {
  useEffect(() => {
    if (to.startsWith('/') && !to.startsWith('//')) {
      window.location.replace(to);
    }
  }, [to]);

  return null;
}
