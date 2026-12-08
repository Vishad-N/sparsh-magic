/** Two-tone line-of-work icons: "a" is the soft back layer, "b" the solid front. */
import type { ReactNode } from 'react';

const ICONS: Record<string, ReactNode> = {
  manufacturing: (<><path className="a" d="M5 4h5v14H5z" /><path className="b" d="M3 29V15l8 5v-5l8 5v-5l10 6v8z" /></>),
  retail: (<><path className="a" d="M5 13h22v16H5z" /><path className="b" d="M5 3h22l3 8a4.5 4.5 0 01-9 1 5 5 0 01-10 0 4.5 4.5 0 01-9-1zM13 19h6v10h-6z" /></>),
  fitness: (<><rect className="a" x="2" y="11" width="4" height="10" rx="2" /><rect className="a" x="26" y="11" width="4" height="10" rx="2" /><path className="b" d="M7 7h5v7h8V7h5v18h-5v-7h-8v7H7z" /></>),
  restaurants: (<><circle className="a" cx="16" cy="17" r="13" /><path className="b" d="M9 4h2v8h1V4h2v8h1V4h2v9a3 3 0 01-2 3v12h-4V16a3 3 0 01-2-3zM23 4c4 2 5 9 3 15h-2v9h-4V12c0-4 1-7 3-8z" /></>),
  distribution: (<><path className="a" d="M2 7h17v17H2z" /><path className="b" d="M20 12h6l4 6v6H20z" /><circle className="b" cx="8" cy="25" r="3.5" /><circle className="b" cx="24" cy="25" r="3.5" /></>),
  healthcare: (<><rect className="a" x="3" y="3" width="26" height="26" rx="8" /><path className="b" d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" /></>),
  finance: (<><circle className="a" cx="21" cy="11" r="9" /><path className="b" d="M4 19h5v10H4zM12 15h5v14h-5zM20 22h5v7h-5z" /></>),
  services: (<><path className="a" d="M11 4h10a2 2 0 012 2v4h-3V7h-8v3H9V6a2 2 0 012-2z" /><rect className="a" x="3" y="9" width="26" height="20" rx="5" /><path className="b" d="M3 14a5 5 0 015-5h16a5 5 0 015 5v3H19v-2h-6v2H3z" /></>),
  owner: (<><circle className="a" cx="16" cy="16" r="14" /><path className="b" d="M7 22L5 10l6 5 5-8 5 8 6-5-2 12zM7 24h18v3H7z" /></>),
  heads: (<><circle className="a" cx="7" cy="12" r="4" /><circle className="a" cx="25" cy="12" r="4" /><circle className="b" cx="16" cy="10" r="6" /><path className="b" d="M6 29c0-15 20-15 20 0z" /></>),
  team: (<><circle className="a" cx="22" cy="9" r="5" /><path className="a" d="M15 27c0-14 15-14 15 0z" /><circle className="b" cx="12" cy="10" r="6" /><path className="b" d="M2 29c0-15 20-15 20 0z" /></>),
  hr: (<><circle className="a" cx="16" cy="16" r="14" /><path className="b" d="M16 26C2 17 8 5 16 12c8-7 14 5 0 14z" /></>),
};

export default function FieldIcon({ id }: { id: string }) {
  return (
    <svg className="fg-icon" viewBox="0 0 32 32" aria-hidden="true">
      {ICONS[id] ?? ICONS.services}
    </svg>
  );
}
