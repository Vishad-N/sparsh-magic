'use client';

import { useState } from 'react';
import { embedUrl, thumb } from '@/lib/videos';
import './video-card.css';

/** One talk, right after the hero. Nothing loads from the YouTube player until the visitor presses play. */
export default function VideoCard({ id, title, length }: { id: string; title: string; length: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <section className="pbt-sec vc-video" id="watch">
      <div className="wrap">
        <div className="vc-video-card">
          <div className="vc-video-screen">
            {playing ? (
              <iframe
                src={embedUrl(id)}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(id)} alt="" loading="lazy" decoding="async" />
                <span className="vc-video-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M8 5.500v13l11-6.500z" />
                  </svg>
                </span>
                <span className="vc-video-time" aria-hidden="true">
                  {length}
                </span>
              </button>
            )}
          </div>
          <div className="vc-video-copy">
            <h2>HR Can Be a Profit Centre.</h2>
            <p>Why every business needs HR, in a three-minute watch from the Sparsh Magic channel.</p>
            <a className="btn liquid btn-lime" href="#start" data-pick-plan="trial" data-pick-note="Watched the HR profit centre video">
              Start free trial
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
