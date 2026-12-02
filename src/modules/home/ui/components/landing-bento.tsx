import { ArrowRightIcon, AudioLinesIcon, FileTextIcon, MessageCircleIcon } from "lucide-react";

import { landingScenes } from "./landing-scenes";

const pitch = landingScenes[0];
const waveform = [
  3, 5, 4, 9, 15, 8, 22, 30, 16, 8, 19, 34, 44, 24, 14, 29,
  19, 10, 4, 7, 14, 26, 36, 22, 14, 30, 20, 9, 14, 7, 4, 3,
];

export function LandingBento() {
  return (
    <section aria-labelledby="landing-bento-title" className="landing-bento landing-section-spacing landing-shell">
      <header className="landing-bento-heading">
        <h2 id="landing-bento-title" className="landing-section-title">Inside a rehearsal.</h2>
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--wiora-mute)] md:text-base">
          Here’s what a practice investor pitch looks like in Wiora.
        </p>
      </header>

      <div className="landing-bento-grid">
        <article className="landing-bento-tile landing-bento-call">
          <header>
            <h3>Practice out loud</h3>
            <p>Your AI counterpart follows up on what you actually say.</p>
          </header>
          <div className="landing-bento-wave" aria-hidden="true">
            {waveform.map((height, index) => (
              <span key={index} style={{ blockSize: `${height}px` }} />
            ))}
          </div>
          <figure className="landing-bento-question">
            <figcaption><AudioLinesIcon aria-hidden="true" /> {pitch.counterpart}</figcaption>
            <div aria-hidden="true" className="landing-bento-silk landing-soft-warm" />
            <blockquote>“Who already paid?”</blockquote>
          </figure>
        </article>

        <article className="landing-bento-tile landing-bento-brief">
          <div aria-hidden="true" className="landing-bento-silk landing-soft-warm" />
          <header>
            <h3>Walk in with a brief</h3>
            <p>Review what Wiora found and what’s still unknown before you join.</p>
          </header>
          <div className="landing-bento-paper">
            <p><FileTextIcon aria-hidden="true" /> Halden Capital</p>
            <dl>
              <div><dt>What we know</dt><dd>They back B2B workflow companies.</dd></div>
              <div><dt>What’s open</dt><dd>Who else is in this round.</dd></div>
            </dl>
          </div>
        </article>

        <article className="landing-bento-tile landing-bento-report">
          <div aria-hidden="true" className="landing-bento-silk landing-report" />
          <header>
            <h3>Find the moment</h3>
            <p>Use the report, transcript, and recording to see where the conversation turned.</p>
          </header>
          <figure className="landing-bento-moment">
            <figcaption>
              <AudioLinesIcon aria-hidden="true" />
              <span>From your report</span>
              <time dateTime="PT43S">0:43</time>
            </figcaption>
            <div className="landing-bento-timeline" aria-hidden="true"><span /></div>
            <blockquote>{pitch.reportWrong}</blockquote>
          </figure>
        </article>

        <article className="landing-bento-tile landing-bento-ask">
          <header>
            <h3>Ask a follow-up</h3>
            <p>Ask about a specific exchange and get something to try in your next run.</p>
          </header>
          <div className="landing-bento-follow-up">
            <figure className="landing-bento-selection">
              <div className="landing-bento-transcript-lines">
                <span aria-hidden="true" />
                <div className="landing-bento-selected-line">
                  <div aria-hidden="true" className="landing-bento-silk landing-report" />
                  <time dateTime="PT43S">0:43</time>
                  <span aria-hidden="true" />
                </div>
                <span aria-hidden="true" />
              </div>
              <figcaption>Selected transcript</figcaption>
            </figure>
            <div className="landing-bento-follow-up-link" aria-hidden="true"><ArrowRightIcon /></div>
            <figure className="landing-bento-replies">
              <div className="landing-bento-reply-lines" aria-hidden="true">
                <span />
                <span><MessageCircleIcon /></span>
              </div>
              <figcaption>Follow-up thread</figcaption>
            </figure>
          </div>
        </article>
      </div>
    </section>
  );
}
