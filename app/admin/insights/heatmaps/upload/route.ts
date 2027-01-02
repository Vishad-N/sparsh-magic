import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin-auth';
import { cleanPath, DEVICES, HeatmapError, parseHeatmap } from '@/lib/heatmap/parse';
import { deleteHeatmaps, saveHeatmap } from '@/lib/heatmap/store';
import { getDb } from '@/lib/payments/db';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 1_000_000;
const MAX_FILES = 12;

const reply = (status: number, body: object) => NextResponse.json(body, { status });

/** The browser resends the admin password on its own, so a request from another site must be turned away. */
function refused(req: Request) {
  if (!isAdmin(req.headers.get('authorization'))) return reply(404, { error: 'Not found' });
  let from = '';
  try {
    from = new URL(req.headers.get('origin') ?? '').host;
  } catch {
    // no or broken Origin header
  }
  if (from !== req.headers.get('host')) return reply(403, { error: 'Upload from the heatmaps page itself.' });
  if (!getDb()) return reply(503, { error: 'No database is connected.' });
  return null;
}

export async function POST(req: Request) {
  const no = refused(req);
  if (no) return no;
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES * 4) return reply(413, { error: 'Those files are too large.' });
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return reply(400, { error: 'No files were received.' });
  }
  const files = form.getAll('files').filter((f): f is File => typeof f !== 'string');
  if (!files.length) return reply(400, { error: 'No files were received.' });
  if (files.length > MAX_FILES) return reply(400, { error: `Upload ${MAX_FILES} files or fewer at a time.` });

  const override = { path: String(form.get('path') ?? ''), device: String(form.get('device') ?? '') };
  const results = [];
  for (const file of files) {
    const name = file.name.slice(0, 160);
    try {
      if (file.size > MAX_BYTES) throw new HeatmapError('This file is larger than 1 MB.');
      const map = parseHeatmap(await file.text(), name, override);
      await saveHeatmap(getDb()!, map);
      results.push({ name, ok: true, path: map.path, device: map.device, kind: map.kind, from: map.from, to: map.to });
    } catch (err) {
      if (!(err instanceof HeatmapError)) console.error('[heatmaps] could not save an upload', err);
      results.push({ name, ok: false, error: err instanceof HeatmapError ? err.message : 'It could not be saved. Try again.' });
    }
  }
  return reply(200, { results });
}

export async function DELETE(req: Request) {
  const no = refused(req);
  if (no) return no;
  const q = new URL(req.url).searchParams;
  const [path, device, from, to] = [cleanPath(q.get('path') ?? ''), q.get('device') ?? '', q.get('from') ?? '', q.get('to') ?? ''];
  if (!path || !DEVICES.some((d) => d === device) || !/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    return reply(400, { error: 'Unknown map.' });
  }
  await deleteHeatmaps(getDb()!, { path, device, from, to });
  return reply(200, { ok: true });
}
