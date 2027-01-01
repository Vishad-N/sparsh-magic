'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { pixelFor } from '@/lib/pixels';

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded?: boolean; version?: string; disablePushState?: boolean };
type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

const started = new Set<string>();

/** Meta's loader, written out: it queues calls until their script arrives. */
function load(): Fbq {
  const w = window as PixelWindow;
  if (w.fbq) return w.fbq;
  const fbq = ((...args: unknown[]) => (fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args))) as Fbq;
  Object.assign(fbq, { queue: [], loaded: true, version: '2.0', disablePushState: true });
  w.fbq = w._fbq = fbq;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);
  return fbq;
}

/** Sends a PageView to the pixel of the page being viewed, and to no other page's pixel. */
export default function MetaPixel() {
  const path = usePathname() ?? '/';

  useEffect(() => {
    const id = pixelFor(path);
    if (!id) return;
    const fbq = load();
    if (!started.has(id)) {
      started.add(id);
      // no automatic button and form-field collection: page views only
      fbq('set', 'autoConfig', false, id);
      fbq('init', id);
    }
    fbq('trackSingle', id, 'PageView');
  }, [path]);

  return null;
}
