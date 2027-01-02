'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import PostBody from '@/components/PostBody';
import { formatDate, readMinutes, slugify, toBlocks } from '@/lib/blog';
import type { Draft } from '@/lib/blog-store';

const TOOLS = [
  ['## ', 'Heading'],
  ['- ', 'List item'],
  ['> ', 'Quote'],
] as const;

export default function Editor({ initial, isNew: startsNew, canDelete: startsDeletable, categories }: { initial: Draft; isNew: boolean; canDelete: boolean; categories: string[] }) {
  const [post, setPost] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [isNew, setNew] = useState(startsNew);
  const [canDelete, setCanDelete] = useState(startsDeletable);
  const [ownSlug, setOwnSlug] = useState(false);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState<{ bad?: boolean; text: string } | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  const dirty = (['slug', 'title', 'date', 'category', 'excerpt', 'text'] as const).some((k) => post[k] !== saved[k]);
  const body = toBlocks(post.text);
  const set = (change: Partial<Draft>) => {
    setPost((p) => ({ ...p, ...change }));
    setNote(null);
  };

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = async (published: boolean) => {
    if (busy) return;
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch('/admin/blog/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...post, published, isNew }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNote({ bad: true, text: out.error ?? 'It could not be saved. Your text is still here, so try again.' });
      } else {
        const next = { ...post, published };
        setPost(next);
        setSaved(next);
        if (isNew) {
          setNew(false);
          setCanDelete(true);
          window.history.replaceState(null, '', `/admin/blog/edit?slug=${post.slug}`);
        }
        setNote({ text: published ? 'Published. It is on the site now.' : saved.published ? 'Unpublished. It is off the site and kept as a draft.' : 'Draft saved. Visitors cannot see it.' });
      }
    } catch {
      setNote({ bad: true, text: 'No connection. Your text is still here, so try again.' });
    }
    setBusy(false);
  };

  const remove = async () => {
    setBusy(true);
    const res = await fetch(`/admin/blog/save?slug=${encodeURIComponent(post.slug)}`, { method: 'DELETE' }).catch(() => null);
    if (res?.ok) {
      setSaved(post);
      // after the unsaved-changes warning has been taken off
      setTimeout(() => window.location.assign('/admin/blog'));
      return;
    }
    setNote({ bad: true, text: (await res?.json().catch(() => null))?.error ?? 'It could not be deleted. Try again.' });
    setBusy(false);
  };

  /** Puts the mark at the start of the line the cursor is on, or takes it off again. */
  const mark = (sign: string) => {
    const el = area.current!;
    const start = post.text.lastIndexOf('\n', el.selectionStart - 1) + 1;
    const rest = post.text.slice(start);
    const old = /^(## |- |> )/.exec(rest)?.[0] ?? '';
    const add = old === sign ? '' : sign;
    const at = Math.max(start, el.selectionStart + add.length - old.length);
    set({ text: post.text.slice(0, start) + add + rest.slice(old.length) });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(at, at);
    });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save(post.published);
  };

  return (
    <div className="bl">
      <form
        className="wrap"
        onSubmit={submit}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
            e.preventDefault();
            save(post.published);
          }
        }}
      >
        <header className="bl-bar">
          <a className="bl-back" href="/admin/blog">
            All posts
          </a>
          <span className={saved.published ? 'bl-state is-live' : 'bl-state'}>{saved.published ? 'Published' : 'Draft'}</span>
          <span className="bl-dirty">{dirty ? 'Not saved yet' : ''}</span>
          <div className="bl-acts">
            {saved.published && !isNew && (
              <a className="bl-btn" href={`/blog/${saved.slug}`} target="_blank" rel="noopener">
                View
              </a>
            )}
            <button type="button" className="bl-btn" disabled={busy} onClick={() => save(false)}>
              {saved.published ? 'Unpublish' : 'Save draft'}
            </button>
            <button type="button" className="bl-btn is-main" disabled={busy} onClick={() => save(true)}>
              {busy ? 'Saving' : saved.published ? 'Update' : 'Publish'}
            </button>
          </div>
        </header>
        <p className={note?.bad ? 'bl-msg is-bad' : 'bl-msg'} role="status">
          {note?.text}
        </p>

        <div className="bl-tabs" role="group" aria-label="View">
          {(['write', 'preview'] as const).map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t === 'write' ? 'Write' : 'Preview'}
            </button>
          ))}
        </div>

        <div className="bl-cols" data-tab={tab}>
          <section className="bl-write" aria-label="Write">
            <label className="bl-field">
              <span>Title</span>
              <input className="bl-title" value={post.title} maxLength={200} onChange={(e) => set({ title: e.target.value, ...(isNew && !ownSlug ? { slug: slugify(e.target.value) } : {}) })} />
            </label>
            <label className="bl-field">
              <span>Web address</span>
              <span className="bl-slug">
                <em>/blog/</em>
                <input
                  value={post.slug}
                  readOnly={!isNew}
                  maxLength={100}
                  onChange={(e) => {
                    setOwnSlug(true);
                    set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') });
                  }}
                />
              </span>
              <small>{isNew ? 'Made from the title. It cannot be changed after the first save.' : 'Fixed, so links to this post keep working.'}</small>
            </label>
            <div className="bl-two">
              <label className="bl-field">
                <span>Category</span>
                <input value={post.category} maxLength={40} list="bl-cats" onChange={(e) => set({ category: e.target.value })} />
                <datalist id="bl-cats">
                  {categories.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </label>
              <label className="bl-field">
                <span>Date shown</span>
                <input type="date" value={post.date} onChange={(e) => set({ date: e.target.value })} />
              </label>
            </div>
            <label className="bl-field">
              <span>Short summary</span>
              <textarea rows={2} value={post.excerpt} maxLength={400} onChange={(e) => set({ excerpt: e.target.value })} />
              <small>Shown on the blog list and in Google results.</small>
            </label>
            <div className="bl-field">
              <div className="bl-tools">
                <label htmlFor="bl-text">Post</label>
                {TOOLS.map(([sign, label]) => (
                  <button key={label} type="button" onClick={() => mark(sign)}>
                    {label}
                  </button>
                ))}
              </div>
              <textarea id="bl-text" ref={area} className="bl-text" rows={20} value={post.text} maxLength={50000} onChange={(e) => set({ text: e.target.value })} />
              <small>Leave an empty line between paragraphs. To format a line, put the cursor on it and press a button above.</small>
            </div>
            {canDelete && (
              <div className="bl-delete">
                {asking ? (
                  <>
                    <p>Delete this post for good? This cannot be undone.</p>
                    <button type="button" className="bl-btn is-danger" disabled={busy} onClick={remove}>
                      Delete for good
                    </button>
                    <button type="button" className="bl-btn" onClick={() => setAsking(false)}>
                      Keep it
                    </button>
                  </>
                ) : (
                  <button type="button" className="bl-btn" onClick={() => setAsking(true)}>
                    Delete post
                  </button>
                )}
              </div>
            )}
          </section>

          <section className="bl-preview" aria-label="Preview">
            <div className="post-head">
              <span className="post-meta">
                {post.category && <span className="tag">{post.category}</span>}
                <time dateTime={post.date}>{post.date && formatDate(post.date)}</time>
                {body.length > 0 && <span>{readMinutes({ ...post, body })} min read</span>}
              </span>
              <h1>{post.title || 'Your title'}</h1>
              <p className="post-dek">{post.excerpt || 'Your short summary.'}</p>
            </div>
            <div className="prose">{body.length ? <PostBody body={body} /> : <p>The post appears here as you write.</p>}</div>
          </section>
        </div>
      </form>
    </div>
  );
}
