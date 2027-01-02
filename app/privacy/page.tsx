import type { Metadata } from 'next';
import { PageHero } from '@/components/Blocks';
import { site } from '@/lib/data';
import Backdrop from '@/components/Backdrop';
import { bd } from '@/lib/backdrops';
import { clarityId } from '@/lib/clarity';
import { anyPixel } from '@/lib/pixels';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Sparsh Magic collects and uses the information you share with us.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero crumbs={[{ label: 'Privacy' }]} backdrop={bd.legal.hero} eyebrow="Legal" title="Privacy policy" lead={`How ${site.legalName} handles the information you share with us.`} />
      <section className="sec-tight" style={{ paddingTop: 0 }}>
        <Backdrop items={bd.legal.body} />
        <div className="prose wrap wrap-narrow">
          <h2>What we collect</h2>
          <p>When you fill in the AURA Scan, contact form or career form, we collect what you enter: typically your name, phone number, email, business name, and your answers to the scan questions.</p>
          <p>We record which website or campaign brought you here, for the length of your visit, and save it with any form you send.</p>
          <h2>How we use it</h2>
          <ul>
            <li>To contact you about your enquiry, scan results or application.</li>
            <li>To prepare your AURA system health report and debrief.</li>
            <li>To improve our diagnostic, using answers in aggregate and without identifying you.</li>
          </ul>
          <p>We do not sell your information, and we do not share it with third parties for their own marketing.</p>
          <h2>How long we keep it</h2>
          <p>We keep enquiry and scan data for as long as needed to serve you, and delete it on request.</p>
          <h2>Your choices</h2>
          <p>
            You can ask us to see, correct or delete your information at any time by writing to <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
          <h2>Heatmaps</h2>
          <p>
            To improve our pages, we record which parts of a page are clicked or tapped, how far it is scrolled, how long each part stays on screen, the kind of device (computer,
            tablet or phone) and the date. This uses no cookies, and we do not save your name, your IP address or anything you type with it. We delete these records after 180 days.
            Turn on &ldquo;Do Not Track&rdquo; or Global Privacy Control in your browser to switch it off.
          </p>
          {clarityId ? (
            <>
              <h2>Website analytics</h2>
              <p>
                We use Microsoft Clarity to understand how visitors use this website, so that we can improve it and our services. Clarity records interactions such as clicks, scrolling,
                mouse movement and pages visited, along with device, browser and approximate location information, and shows them to us as heatmaps and session replays.
              </p>
              <h2>Cookies</h2>
              <p>
                Microsoft Clarity uses first-party and third-party cookies and similar technologies to collect this information. Microsoft processes it and may also use it for its own
                purposes, including advertising, as described in the{' '}
                <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">
                  Microsoft Privacy Statement
                </a>
                . You can block or delete cookies in your browser settings.
              </p>
            </>
          ) : (
            !anyPixel && (
              <>
                <h2>Cookies</h2>
                <p>This website does not use advertising or tracking cookies.</p>
              </>
            )
          )}
          {anyPixel && (
            <>
              <h2>Advertising measurement</h2>
              <p>
                Our home page and solution pages use the Meta Pixel to measure how our advertisements perform. It can set cookies and tells Meta that a page was viewed, along with
                device and browser information. You can block or delete cookies in your browser settings, and manage ad preferences in your Meta account.
              </p>
            </>
          )}
          <p className="byline">This is a summary policy and should be reviewed by the Sparsh Magic team before publication.</p>
        </div>
      </section>
    </>
  );
}
