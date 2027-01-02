import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin-auth';
import { allPosts, deletePost, isBuiltIn, savePost, type Draft } from '@/lib/blog-store';
import { toBlocks } from '@/lib/blog';
import { getDb } from '@/lib/payments/db';

export const dynamic = 'force-dynamic';

const reply = (status: number, body: object) => NextResponse.json(body, { status });
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The browser resends the admin password on its own, so a request from another site must be turned away. */
function refused(req: Request) {
  if (!isAdmin(req.headers.get('authorization'))) return reply(404, { error: 'Not found' });
  let from = '';
  try {
    from = new URL(req.headers.get('origin') ?? '').host;
  } catch {
    // no or broken Origin header
  }
  if (from !== req.headers.get('host')) return reply(403, { error: 'Save from the blog page itself.' });
  if (!getDb()) return reply(503, { error: 'No database is connected, so posts cannot be saved.' });
  return null;
}

/** So the change shows at once, not a minute later. */
function refresh(slug: string) {
  revalidatePath('/blog');
  // the post's own address as well: the pattern alone misses pages first built on demand
  revalidatePath(`/blog/${slug}`);
  revalidatePath('/blog/[slug]', 'page');
}

function check(p: Draft): string {
  if (p.title.length < 3 || p.title.length > 200) return 'Give the post a title of 3 to 200 characters.';
  if (!SLUG.test(p.slug) || p.slug.length > 100) return 'The web address may use small letters, numbers and hyphens only.';
  // the round trip rejects days that do not exist, such as 31 February
  const day = new Date(`${p.date}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== p.date) return 'Choose a date.';
  if (p.text.length > 50_000 || p.excerpt.length > 400 || p.category.length > 40) return 'The text, summary or category is too long.';
  if (!p.published) return '';
  if (!p.category) return 'Add a category before publishing.';
  if (!p.excerpt) return 'Add a short summary before publishing.';
  if (!toBlocks(p.text).length) return 'Write the post before publishing.';
  return '';
}

export async function POST(req: Request) {
  const no = refused(req);
  if (no) return no;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return reply(400, { error: 'Nothing was received.' });
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const post: Draft = {
    slug: str(body.slug),
    title: str(body.title),
    date: str(body.date),
    category: str(body.category),
    excerpt: str(body.excerpt),
    text: str(body.text).replace(/\r/g, ''),
    published: body.published === true,
  };
  const wrong = check(post);
  if (wrong) return reply(400, { error: wrong });
  try {
    // a new post must not silently replace one that already has this address
    if (body.isNew && (await allPosts()).some((p) => p.slug === post.slug)) {
      return reply(409, { error: 'Another post already uses this web address. Change it and save again.' });
    }
    await savePost(getDb()!, post);
  } catch (err) {
    console.error('[blog] could not save a post', err);
    return reply(500, { error: 'It could not be saved. Your text is still here, so try again.' });
  }
  refresh(post.slug);
  return reply(200, { ok: true });
}

export async function DELETE(req: Request) {
  const no = refused(req);
  if (no) return no;
  const slug = new URL(req.url).searchParams.get('slug') ?? '';
  if (!SLUG.test(slug)) return reply(400, { error: 'Unknown post.' });
  if (isBuiltIn(slug)) return reply(400, { error: 'This is one of the first four posts. Unpublish it to take it off the site.' });
  try {
    await deletePost(getDb()!, slug);
  } catch (err) {
    console.error('[blog] could not delete a post', err);
    return reply(500, { error: 'It could not be deleted. Try again.' });
  }
  refresh(slug);
  return reply(200, { ok: true });
}
