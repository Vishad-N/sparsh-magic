'use client';

import { useState } from 'react';

/** Delete, asked twice: the first press only opens the question. */
export default function DeleteButton({ slug, title }: { slug: string; title: string }) {
  const [state, setState] = useState<'idle' | 'asking' | 'busy'>('idle');
  const [error, setError] = useState('');

  const remove = async () => {
    setState('busy');
    setError('');
    const res = await fetch(`/admin/blog/save?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' }).catch(() => null);
    if (res?.ok) return window.location.reload();
    setError((await res?.json().catch(() => null))?.error ?? 'It could not be deleted. Try again.');
    setState('asking');
  };

  if (state === 'idle') {
    return (
      <button type="button" className="bl-btn is-quiet-danger" onClick={() => setState('asking')}>
        Delete<span className="sr-only"> {title}</span>
      </button>
    );
  }
  return (
    <div className="bl-confirm" role="group" aria-label={`Delete ${title}`}>
      <p role="status">{error || 'Delete for good? This cannot be undone.'}</p>
      {/* focus lands on the safe choice */}
      <button type="button" className="bl-btn" autoFocus disabled={state === 'busy'} onClick={() => setState('idle')}>
        Keep it
      </button>
      <button type="button" className="bl-btn is-danger" disabled={state === 'busy'} onClick={remove}>
        {state === 'busy' ? 'Deleting' : 'Delete'}
      </button>
    </div>
  );
}
