import type { MetadataRoute } from 'next';
import { publishedPosts } from '@/lib/blog-store';
import { industries, site } from '@/lib/data';

// made on each request, so a new post is listed at once
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await publishedPosts();
  const pages = ['', '/framework', '/solutions/pbtaas', '/solutions/virtual-chro', '/solutions/hiring-intelligence', '/solutions/hrms', '/aura', '/industries', '/results', '/videos', '/about', '/about/meetings', '/team', '/culture', '/career', '/blog', '/contact', '/privacy', '/terms'];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : p === '/aura' || p === '/framework' ? 0.9 : 0.7 })),
    ...industries.map((i) => ({ url: `${site.url}/industries/${i.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: p.date, changeFrequency: 'yearly' as const, priority: 0.5 })),
  ];
}
