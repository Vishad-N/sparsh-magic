'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** Two presses: the first asks, the second removes. */
export default function Remove({ query }: { query: string }) {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'sure' | 'busy' | 'failed'>('idle');

  async function remove() {
    setState('busy');
    const res = await fetch(`/admin/insights/heatmaps/upload?${query}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) return setState('failed');
    router.push('/admin/insights/heatmaps');
    router.refresh();
  }

  if (state === 'idle') {
    return (
      <button type="button" className="hm-quiet" onClick={() => setState('sure')}>
        Remove these maps
      </button>
    );
  }
  return (
    <span className="hm-sure" role="group" aria-label="Confirm removing these maps">
      <span role="status">{state === 'failed' ? 'That did not work.' : 'Remove every map for these dates and device?'}</span>
      <button type="button" className="in-btn hm-danger" disabled={state === 'busy'} onClick={remove}>
        {state === 'busy' ? 'Removing' : 'Remove'}
      </button>
      <button type="button" className="in-btn" autoFocus onClick={() => setState('idle')}>
        Keep
      </button>
    </span>
  );
}
