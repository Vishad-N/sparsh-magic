import type { ReactNode } from 'react';
import { productFont } from '@/lib/product-font';
import '@/styles/pbtaas.css';
import '@/styles/vchro.css';
import { vchroTheme } from '@/lib/vchro';

export default function VchroLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`pbt vc ${productFont.variable}`} data-theme={vchroTheme}>
      {children}
    </div>
  );
}
