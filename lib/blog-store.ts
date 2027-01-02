/** Blog posts as the site shows them: the built-in ones, plus whatever was saved on /admin/blog. */
import { getDb } from '@/lib/payments/db';
import type { Db } from '@/lib/payments/store';
import { posts as builtIn, toBlocks, toText, type Post } from './blog';

export type Draft = Omit<Post, 'body'> & { text: string; published: boolean };

// made on first save, so a deploy needs no separate database step (db/schema.sql has the same table)
const TABLE = `CREATE TABLE IF NOT EXISTS blog_posts (
  slug text PRIMARY KEY, title text NOT NULL, date date NOT NULL, category text NOT NULL,
  excerpt text NOT NULL, body text NOT NULL, published boolean NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
)`;

async function savedPosts(): Promise<Draft[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const { rows } = await db.query('SELECT slug, title, to_char(date, \'YYYY-MM-DD\') AS date, category, excerpt, body AS text, published FROM blog_posts');
    return rows as Draft[];
  } catch (err) {
    // 42P01: no table, so nothing has been saved yet
    if ((err as { code?: string }).code === '42P01') return [];
    // A build can do without the database. A running site must not: throwing keeps the last good page
    // on show, where falling back would bring an unpublished post back.
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      console.error('[blog] no database during the build, using the built-in posts', err);
      return [];
    }
    throw err;
  }
}

/** Every post, drafts included, newest first. */
export async function allPosts(): Promise<Draft[]> {
  const bySlug = new Map<string, Draft>(builtIn.map(({ body, ...p }) => [p.slug, { ...p, text: toText(body), published: true }]));
  for (const p of await savedPosts()) {
    // a row with no title marks a built-in post as deleted; a saved post always has one
    if (p.title) bySlug.set(p.slug, p);
    else bySlug.delete(p.slug);
  }
  return [...bySlug.values()].sort((a, b) => b.date.localeCompare(a.date));
}

/** What visitors see. */
export async function publishedPosts(): Promise<Post[]> {
  return (await allPosts()).filter((p) => p.published).map(({ text, published, ...p }) => ({ ...p, body: toBlocks(text) }));
}

export async function savePost(db: Db, p: Draft) {
  await db.query(TABLE);
  await db.query(
    `INSERT INTO blog_posts (slug, title, date, category, excerpt, body, published) VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (slug) DO UPDATE SET title = $2, date = $3, category = $4, excerpt = $5, body = $6, published = $7, updated_at = now()`,
    [p.slug, p.title, p.date, p.category, p.excerpt, p.text, p.published],
  );
}

export async function deletePost(db: Db, slug: string) {
  // a built-in post lives in the code, so removing its row would bring it back: mark it deleted instead
  if (builtIn.some((p) => p.slug === slug)) {
    await savePost(db, { slug, title: '', date: '2000-01-01', category: '', excerpt: '', text: '', published: false });
  } else {
    await db.query(TABLE);
    await db.query('DELETE FROM blog_posts WHERE slug = $1', [slug]);
  }
}
