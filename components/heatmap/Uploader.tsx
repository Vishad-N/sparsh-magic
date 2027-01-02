'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type DragEvent } from 'react';
import { UploadIcon } from './icons';

type Result = { name: string; ok: boolean; error?: string; path?: string; kind?: string };
const ADDRESS = '/admin/insights/heatmaps/upload';

export default function Uploader({ clarityUrl }: { clarityUrl: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [path, setPath] = useState('');
  const [device, setDevice] = useState('');

  async function send(files: FileList | null) {
    if (!files?.length || busy) return;
    setBusy(true);
    setError(null);
    setResults([]);
    const form = new FormData();
    for (const file of files) form.append('files', file);
    form.append('path', path);
    form.append('device', device);
    try {
      const res = await fetch(ADDRESS, { method: 'POST', body: form });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? `The upload failed (${res.status}).`);
      setResults(body.results);
      router.refresh();
    } catch (err) {
      setError(err instanceof TypeError ? 'The website could not be reached. Check your connection and try again.' : (err as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  const drag = (e: DragEvent, on: boolean) => {
    e.preventDefault();
    setOver(on);
  };

  return (
    <section className="hm-upload" id="add" aria-labelledby="hm-add">
      <div className="hm-steps">
        <h2 id="hm-add">Add a file from Clarity</h2>
        <ol>
          <li>
            Open <a href={clarityUrl} target="_blank" rel="noreferrer">Clarity heatmaps</a> and pick a page.
          </li>
          <li>Choose Click, Scroll or Attention, then download the CSV.</li>
          <li>Drop the files here. Several at once is fine.</li>
        </ol>
        <details>
          <summary>Clarity did not name the page or device?</summary>
          <div className="hm-fields">
            <label>
              Page address
              <input value={path} onChange={(e) => setPath(e.target.value)} placeholder="/about" />
            </label>
            <label>
              Device
              <select value={device} onChange={(e) => setDevice(e.target.value)}>
                <option value="">Read from the file</option>
                <option value="pc">Desktop</option>
                <option value="tablet">Tablet</option>
                <option value="mobile">Phone</option>
              </select>
            </label>
          </div>
        </details>
      </div>
      <div className="hm-dropcol">
        <label className={`hm-drop${over ? ' is-over' : ''}${busy ? ' is-busy' : ''}`} onDragEnter={(e) => drag(e, true)} onDragOver={(e) => drag(e, true)} onDragLeave={(e) => drag(e, false)} onDrop={(e) => (drag(e, false), send(e.dataTransfer.files))}>
          <input ref={input} type="file" accept=".csv,text/csv" multiple disabled={busy} onChange={(e) => send(e.target.files)} />
          <UploadIcon size={32} />
          <b>{busy ? 'Reading your files' : over ? 'Let go to add them' : 'Drop CSV files here'}</b>
          <span>or press to choose them</span>
        </label>
        <div aria-live="polite">
          {error && <p className="hm-result is-bad">{error}</p>}
          {results.map((r) => (
            <p key={r.name} className={`hm-result ${r.ok ? 'is-good' : 'is-bad'}`}>
              <b>{r.ok ? `Added the ${r.kind} map for ${r.path}` : r.name}</b>
              {!r.ok && <span>{r.error}</span>}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
