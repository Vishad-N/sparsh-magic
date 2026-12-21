import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import { productFont } from '@/lib/product-font';
import '@/styles/pbtaas.css';
import '@/styles/pbtaas-saas.css';
import '@/components/pbtaas/section-bg.css';
import { pbtaasTheme } from '@/lib/pbtaas';

const inter = Inter({ subsets: ['latin'], variable: '--font-pb', display: 'swap' });

export default function PbtaasLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`pbt pb ${productFont.variable} ${inter.variable}`} data-theme={pbtaasTheme}>
      {children}
    </div>
  );
}
