'use client';

import { usePathname, useSearchParams } from 'next/navigation';

const LINKS: [string, string][] = [
  ['/admin/insights', 'Overview'],
  ['/admin/insights/journey', 'Journey'],
  ['/admin/insights/clarity', 'Website behaviour'],
  ['/admin/insights/heatmaps', 'Heatmaps'],
  ['/admin/insights/reports', 'Reports'],
  ['/admin/leads', 'Leads'],
  ['/admin/blog', 'Blog'],
];

/** A layout cannot read the query, so `?embed=1` (inside the CRM) is handled here. */
export default function Nav() {
  const path = usePathname();
  if (useSearchParams().get('embed') === '1') return <p className="in-embed">Open the full page from the CRM sidebar.</p>;
  return (
    <nav className="in-nav" aria-label="Insights">
      {LINKS.map(([href, label]) => {
        const here = href === '/admin/insights' ? path === href : path.startsWith(href);
        return (
          <a key={href} href={href} aria-current={here ? 'page' : undefined}>
            {label}
          </a>
        );
      })}
    </nav>
  );
}
