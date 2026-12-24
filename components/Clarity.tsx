'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { clarityId } from '@/lib/clarity';

export default function Clarity() {
  const path = usePathname();
  // never record the leads dashboard: it shows visitors' names and phone numbers
  if (!clarityId || path.startsWith('/admin')) return null;
  return (
    <Script id="ms-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
    </Script>
  );
}
