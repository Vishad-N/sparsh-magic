import type { ReactNode } from 'react';
import { productFont } from '@/lib/product-font';
import '@/styles/pbtaas.css';
import { pbtaasTheme } from '@/lib/pbtaas';

export default function PbtaasLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`pbt ${productFont.variable}`} data-theme={pbtaasTheme}>
      {children}
    </div>
  );
}
