"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";

const counterparts = [
  { title: "Job interviews", role: "The interviewer", line: "What did you decide when the plan stopped working?" },
  { title: "Investor pitches", role: "The investor", line: "Who’s paying, and why did they choose you?" },
  { title: "Sales and client calls", role: "The buyer", line: "What happens if legal needs another week?" },
  { title: "Negotiations", role: "The counterparty", line: "What can you offer if we hold the price?" },
  { title: "Leadership talks", role: "The team lead", line: "What should I tell the team about this decision?" },
  { title: "Difficult conversations", role: "The colleague", line: "Why am I hearing about this now?" },
];

const surfaces = [
  "landing-ember",
  "landing-report",
  "landing-close",
  "landing-soft-warm",
  "landing-research",
  "landing-soft-cool",
];

export function LandingCounterpartReel() {
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { amount: 0.15 });
  const [pageVisible, setPageVisible] = useState(true);
  const paused = !visible || !pageVisible;

  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return (
    <section ref={section} aria-labelledby="counterpart-reel-title" className="landing-shell pt-10 md:pt-14">
      <h2 id="counterpart-reel-title" className="landing-section-title mx-auto max-w-[25ch] px-2 text-center">
        An AI counterpart for the conversation you have coming.
      </h2>
      <p className="mx-auto mt-4 max-w-[42rem] px-2 text-center text-[15px] leading-relaxed text-[var(--wiora-mute)] md:text-base">
        Rehearse interviews, pitches, and tough conversations with a counterpart who responds in role.
      </p>
      <ul className="sr-only">
        {counterparts.map((item) => <li key={item.title}>{item.title}. {item.role}. {item.line}</li>)}
      </ul>
      <TiltedGridHero
        itemCount={counterparts.length}
        speed={4.5}
        tileHeight={66}
        aspectRatio={1.1}
        gap={9}
        axis={50}
        curve={52}
        fade={8}
        paused={paused}
        className="mt-10 hidden h-[470px] w-full lg:block"
        renderTile={(index, sequence) => {
          const item = counterparts[index];
          return (
            <div className="landing-counterpart-tile">
              {sequence % 2 === 1 && (
                <div className={`landing-counterpart-surface ${surfaces[Math.floor(sequence / 2) % surfaces.length]}`} />
              )}
              <div className="relative z-[2] flex h-full flex-col justify-between p-4 sm:p-6">
                <p className="text-[11px] text-white/65 sm:text-xs">{item.role}</p>
                <div>
                  <h3 className="text-lg font-normal leading-tight tracking-tight sm:text-[25px]">{item.title}</h3>
                  <p className="mt-3 text-xs leading-relaxed text-white/75 sm:text-sm">“{item.line}”</p>
                </div>
              </div>
            </div>
          );
        }}
      />
      <div className="landing-counterpart-strip mt-6 lg:hidden" data-paused={!pageVisible} aria-hidden="true">
        <div className="landing-counterpart-strip-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="landing-counterpart-strip-set">
              {counterparts.map((item, index) => (
                <div key={item.title} className="landing-counterpart-tile landing-counterpart-strip-card">
                  {index % 2 === 1 && <div className={`landing-counterpart-surface ${surfaces[index]}`} />}
                  <div className="relative z-[2] flex h-full flex-col justify-between gap-4 p-4">
                    <p className="text-xs text-white/65">{item.role}</p>
                    <div>
                      <p className="text-lg leading-tight tracking-tight">{item.title}</p>
                      <p className="mt-2 text-xs leading-relaxed text-white/75">“{item.line}”</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
