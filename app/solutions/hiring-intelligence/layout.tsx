import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { productFont } from '@/lib/product-font';
import '@/styles/pbtaas.css';
import '@/styles/hiring.css';
import '@/styles/hiring-glass.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-hi', display: 'swap' });

export default function HiringLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`pbt hi ${productFont.variable} ${inter.variable}`} data-theme="signal">
      {children}
    </div>
  );
}
