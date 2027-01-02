import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { isAdmin } from '@/lib/admin-auth';
import { formatDate } from '@/lib/blog';
import { allPosts, type Draft } from '@/lib/blog-store';
import { getDb } from '@/lib/payments/db';
import DeleteButton from './DeleteButton';
import './blog-admin.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Blog posts',
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
};

export default async function BlogAdminPage() {
  if (!isAdmin(headers().get('authorization'))) notFound();

  let posts: Draft[] | null = null;
  try {
    posts = await allPosts();
  } catch (err) {
    console.error('[blog] could not read posts', err);
  }
  const live = posts?.filter((p) => p.published).length ?? 0;

  return (
    <div className="bl">
      <div className="wrap">
        <nav className="bl-nav" aria-label="Admin">
          <a href="/admin/leads">Leads</a>
          <a href="/admin/insights">Insights</a>
          <a href="/admin/blog" aria-current="page">
            Blog
          </a>
        </nav>
        <header className="bl-head">
          <div>
            <h1>Blog posts</h1>
            {posts && (
              <p>
                {live} on the site{posts.length > live && `, ${posts.length - live} in draft`}
              </p>
            )}
          </div>
          <a className="bl-btn is-main" href="/admin/blog/edit">
            Write a new post
          </a>
        </header>
        {!getDb() && (
          <p className="bl-note" role="status">
            No database is connected, so changes cannot be saved. Set <code>DATABASE_URL</code> and restart the site.
          </p>
        )}
        {!posts && (
          <p className="bl-note" role="alert">
            The posts could not be read from the database. Try again in a minute.
          </p>
        )}
        {posts?.length === 0 && <p className="bl-note">There are no posts yet. Write the first one.</p>}
        {posts && (
          <ul className="bl-list">
            {posts.map((p) => (
              <li key={p.slug}>
                <div>
                  <h2>
                    <a href={`/admin/blog/edit?slug=${p.slug}`}>{p.title}</a>
                  </h2>
                  <p>
                    {p.category ? `${p.category}, ` : ''}
                    <time dateTime={p.date}>{formatDate(p.date)}</time>
                  </p>
                </div>
                <span className={p.published ? 'bl-state is-live' : 'bl-state'}>{p.published ? 'Published' : 'Draft'}</span>
                <div className="bl-acts">
                  {p.published && (
                    <a className="bl-btn" href={`/blog/${p.slug}`} target="_blank" rel="noopener">
                      View<span className="sr-only"> {p.title}</span>
                    </a>
                  )}
                  <a className="bl-btn" href={`/admin/blog/edit?slug=${p.slug}`}>
                    Edit<span className="sr-only"> {p.title}</span>
                  </a>
                  <DeleteButton slug={p.slug} title={p.title} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
