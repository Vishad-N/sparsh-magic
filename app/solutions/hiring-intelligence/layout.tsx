import type { ReactNode } from 'react';
import { productFont } from '@/lib/product-font';
import '@/styles/pbtaas.css';
import '@/styles/hiring.css';

export default function HiringLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`pbt hi ${productFont.variable}`} data-theme="signal">
      {children}
    </div>
  );
}
