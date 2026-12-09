import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { productFont } from '@/lib/product-font';
import '@/styles/pbtaas.css';
import '@/styles/hrms.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-hm', display: 'swap' });

export default function HrmsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`pbt hm ${productFont.variable} ${inter.variable}`} data-theme="harbor">
      {children}
    </div>
  );
}
