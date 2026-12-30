'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { captureAttribution } from '@/lib/attribution';

/** Notes where the visit came from, so a form can save it. The team's own pages are left out. */
export default function Attribution() {
  const path = usePathname();
  useEffect(() => {
    if (!path.startsWith('/admin')) captureAttribution();
  }, [path]);
  return null;
}
