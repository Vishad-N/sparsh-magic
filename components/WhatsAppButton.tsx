'use client';

import { usePathname } from 'next/navigation';
import { industries, waLink } from '@/lib/data';
import './whatsapp.css';

/* what the visitor was looking at, in their own words */
const ABOUT: Record<string, string> = {
  '/': 'your home page',
  '/framework': 'the Sparsh Magic System framework (7 pillars, 7 levels)',
  '/solutions/pbtaas': 'TeamXpert',
  '/solutions/pbtaas/feedback': 'TeamXpert feedback',
  '/solutions/virtual-chro': 'vCHROXpert (Virtual CHRO)',
  '/solutions/virtual-chro/feedback': 'vCHROXpert feedback',
  '/solutions/hiring-intelligence': 'TalentXpert',
  '/solutions/hiring-intelligence/feedback': 'TalentXpert feedback',
  '/solutions/hrms': 'HROrbit',
  '/solutions/hrms/feedback': 'HROrbit feedback',
  '/industries': 'the industries you work with',
  '/results': 'your client results',
  '/about': 'Sparsh Magic and Rupak Aich',
  '/about/meetings': 'your client meetings',
  '/team': 'your team',
  '/culture': 'your culture',
  '/career': 'careers at Sparsh Magic',
  '/videos': 'your videos',
  '/blog': 'your blog',
  '/contact': 'how to contact you',
  '/aura': 'the AURA Scan',
  '/privacy': 'your privacy policy',
  '/terms': 'your terms',
};

export function whatsappMessage(path: string) {
  const industry = industries.find((i) => path === `/industries/${i.slug}`);
  const about =
    ABOUT[path] ??
    (industry ? `your work with the ${industry.title} industry` : undefined) ??
    (path.startsWith('/blog/') ? `your blog article "${path.slice(6).replace(/-/g, ' ')}"` : undefined);
  return `Hi Sparsh Magic, I was on your website${about ? `, looking at ${about}` : ''}. I would like to know more.`;
}

/** The WhatsApp enquiry button, bottom right on every public page. */
export default function WhatsAppButton() {
  const path = usePathname() ?? '/';
  if (path.startsWith('/admin')) return null;

  return (
    <a className="wa-fab" href={waLink(whatsappMessage(path))} target="_blank" rel="noopener noreferrer" aria-label="Ask us on WhatsApp (opens in a new tab)">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 01-3.4-3c-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3z" />
      </svg>
      <span>WhatsApp us</span>
    </a>
  );
}
