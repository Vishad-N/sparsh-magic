import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { isAdmin } from '@/lib/admin-auth';
import { allPosts, isBuiltIn } from '@/lib/blog-store';
import Editor from './Editor';
import '../blog-admin.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Edit post',
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
};

export default async function EditPostPage({ searchParams }: { searchParams: { slug?: string } }) {
  if (!isAdmin(headers().get('authorization'))) notFound();
  const posts = await allPosts();
  const post = searchParams.slug ? posts.find((p) => p.slug === searchParams.slug) : undefined;
  if (searchParams.slug && !post) notFound();
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return (
    <Editor
      key={post?.slug ?? 'new'}
      initial={post ?? { slug: '', title: '', date: today, category: '', excerpt: '', text: '', published: false }}
      isNew={!post}
      canDelete={Boolean(post) && !isBuiltIn(post!.slug)}
      categories={[...new Set(posts.map((p) => p.category).filter(Boolean))]}
    />
  );
}
