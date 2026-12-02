"use client";

import { Fragment, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, AudioLines, FileText, MessageCircle, RotateCcw } from "lucide-react";

import { BxsQuoteAltLeftIcon, BxsQuoteAltRightIcon } from "@/components/ui/quote-icons";
import { Reveal } from "@/modules/home/ui/components/landing-ui";

const situations = [
  {
    title: "Job interviews",
    body: "An interviewer who will not leave the project until you name the decision you made. Sit across from that follow-up before Tuesday.",
  },
  {
    title: "Investor pitches",
    body: "A partner who lets the story run for one slide, then asks who paid - and stays there.",
  },
  {
    title: "Sales and client calls",
    body: "A buyer who is friendly about timeline until procurement and legal arrive in the same sentence.",
  },
  {
    title: "Negotiations",
    body: "The other side can turn a concession into a gift while you are still speaking. You hear it live, then you answer.",
  },
  {
    title: "Leadership talks",
    body: "The person who has to carry your words into the next room. Practice the version that survives that meeting.",
  },
  {
    title: "Difficult conversations",
    body: "The conversation you keep delaying. Sit across from them once, then have it for real.",
  },
];

const statementLead = "You can script your answers. You cannot script theirs.";
const statementBody = "The follow-up you didn’t expect. The objection that changes the conversation. Meet an AI counterpart who responds to what you say,";
const statementClosing = "so you can find your footing before the real conversation.";
const conversationStatement = `${statementLead} ${statementBody} ${statementClosing}`;
const statementWords = conversationStatement.split(" ");
const leadWordCount = statementLead.split(" ").length;

function StatementQuote({ side, index }: { side: "left" | "right"; index: number }) {
  const Icon = side === "left" ? BxsQuoteAltLeftIcon : BxsQuoteAltRightIcon;
  return (
    <span className={`landing-statement-quote ${side === "left" ? "mr-[0.2em]" : "ml-[0.2em]"}`}>
      <Icon focusable="false" className="block size-full" />
      <span className="landing-statement-ink" style={{
        opacity: `clamp(0, calc(var(--statement-progress, 1) * ${statementWords.length} - ${index}), 1)`,
      }}>
        <Icon focusable="false" className="block size-full" />
      </span>
    </span>
  );
}

export function LandingProblem() {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = section.current;
    const sticky = panel.current;
    if (!element || !sticky) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function update() {
      frame = 0;
      if (!element || !sticky) return;
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      const distance = element.offsetHeight - sticky.offsetHeight;
      const progress = preference.matches ? 1 : Math.min(1, Math.max(0,
        (top - element.getBoundingClientRect().top) / Math.max(1, distance * 0.85),
      ));
      element.style.setProperty("--statement-progress", String(progress));
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(element);
    observer.observe(sticky);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    preference.addEventListener("change", scheduleUpdate);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      preference.removeEventListener("change", scheduleUpdate);
    };
  }, []);

  return (
    <section ref={section} className="landing-statement" aria-label="Prepare for the unexpected">
      <div ref={panel} className="landing-statement-panel landing-shell">
        <h2 className="landing-statement-text" aria-label={conversationStatement}>
          {statementWords.map((word, index) => (
            <Fragment key={index}>
              {index === leadWordCount && <span aria-hidden className="landing-statement-break" />}
              <span aria-hidden className="inline-block whitespace-pre">
                {index === 0 && <StatementQuote side="left" index={index} />}
                <span className={`landing-statement-word${index < leadWordCount ? " font-semibold" : ""}`}>
                  {word}
                  <span className="landing-statement-ink" style={{
                    opacity: `clamp(0, calc(var(--statement-progress, 1) * ${statementWords.length} - ${index}), 1)`,
                  }}>{word}</span>
                </span>
                {index === leadWordCount - 1 && <StatementQuote side="right" index={index} />}
                {" "}
              </span>
            </Fragment>
          ))}
        </h2>
      </div>
    </section>
  );
}

function SituationCard({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[24px] bg-[var(--wiora-mist)] px-6 py-6">
      <h3 className="text-[17px] font-medium tracking-tight">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-[var(--wiora-mute)]">{body}</p>
    </article>
  );
}

export function LandingSituations() {
  const [featured, pitch, sales, ...rest] = situations;

  return (
    <section id="features" className="scroll-mt-24">
      <div className="landing-shell flex flex-col gap-8 py-16 md:gap-10 md:py-24">
        <Reveal className="max-w-[36rem]">
          <h2 className="landing-section-title">
            An AI counterpart for the conversation you have coming.
          </h2>
        </Reveal>

        <div className="grid gap-3 md:grid-cols-3">
          <article className="landing-ember relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-[24px] p-6 md:col-span-2 md:row-span-2 md:min-h-[320px] md:p-8">
            <h3 className="text-[1.65rem] font-normal tracking-[-0.03em] text-white md:text-[2rem]">
              {featured.title}
            </h3>
            <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-white/70">
              {featured.body}
            </p>
          </article>
          <SituationCard title={pitch.title} body={pitch.body} />
          <SituationCard title={sales.title} body={sales.body} />
          {rest.map((item) => (
            <SituationCard key={item.title} title={item.title} body={item.body} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingAfter() {
  const reducedMotion = useReducedMotion();
  const tileMotion = (index: number) => ({
    initial: reducedMotion ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.55, delay: index * 0.08 },
  });
  return (
    <section>
      <div className="landing-shell flex flex-col gap-8 py-16 md:gap-10 md:py-24">
        <Reveal className="max-w-[38rem]">
          <h2 className="landing-section-title">The session ends. The record stays.</h2>
          <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-[var(--wiora-mute)] md:text-base">
            Written from what was said across the table, not from the brief
            you approved before you joined. Practice a weakness again, or take
            the next run. Each live session uses another interview credit.
          </p>
        </Reveal>

        <div className="grid gap-3 md:grid-cols-6">
          <motion.article {...tileMotion(0)} className="landing-report relative order-first flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[24px] p-6 text-white md:col-span-4 md:p-8">
            <div className="relative z-10 max-w-md"><p className="text-sm text-white/65">Your session report</p><h3 className="mt-3 text-2xl font-medium tracking-tight md:text-3xl">See what happened in the moments that mattered.</h3></div>
            <motion.div initial={reducedMotion ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.65, delay: 0.3 }} className="relative z-10 mt-8 max-w-lg rounded-2xl border border-white/20 bg-[#141414]/80 p-5 backdrop-blur-md">
              <p className="text-xs text-white/55">A moment from your conversation</p>
              <p className="mt-3 text-base leading-relaxed">“Then why hasn’t anyone else done this?”</p>
              <div className="mt-4 border-t border-white/15 pt-4 text-sm leading-relaxed text-white/70"><span className="text-white">The opportunity.</span> Lead with one customer and one number.</div>
            </motion.div>
          </motion.article>
          <motion.article {...tileMotion(1)} className="landing-soft-cool relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[24px] p-6 text-white md:col-span-2 md:p-7">
            <div><p className="text-sm text-white/65">Moments</p><h3 className="mt-3 text-2xl tracking-tight">Go back to the turn that changed everything.</h3></div>
            <div className="relative mt-8 rounded-xl border border-white/20 bg-black/25 p-4 backdrop-blur-sm"><div className="flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[#141414]"><AudioLines size={18}/></span><div><p className="text-sm">The follow-up</p><p className="mt-1 text-xs text-white/65">Hear that moment again</p></div></div><div aria-hidden className="mt-4 h-px bg-white/20"><motion.div className="h-full origin-left bg-white/80" initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 2, delay: 0.4, ease: 'easeInOut' }}/></div></div>
          </motion.article>
          <motion.article {...tileMotion(2)} className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[24px] bg-[var(--wiora-mist)] p-6 md:col-span-2 md:p-7">
            <div><FileText size={20} strokeWidth={1.5}/><h3 className="mt-5 text-xl tracking-tight">Every word, within reach.</h3><p className="mt-2 text-sm leading-relaxed text-[var(--wiora-mute)]">Read the transcript and find the exchange you want to revisit.</p></div>
            <div aria-hidden className="mt-7 space-y-2.5"><div className="h-1.5 w-4/5 rounded-full bg-black/15"/><div className="h-1.5 w-full rounded-full bg-black/10"/><div className="h-1.5 w-2/3 rounded-full bg-black/10"/></div>
          </motion.article>
          <motion.article {...tileMotion(3)} className="landing-soft-warm relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[24px] p-6 text-white md:col-span-2 md:p-7">
            <div><MessageCircle size={20} strokeWidth={1.5}/><h3 className="mt-5 text-xl tracking-tight">Ask a better question.</h3><p className="mt-2 text-sm leading-relaxed text-white/70">Explore your report in your own words.</p></div>
            <div className="mt-7 rounded-xl border border-white/20 bg-black/25 px-4 py-3 text-sm backdrop-blur-sm">Why did that answer fall short?</div>
          </motion.article>
          <motion.article {...tileMotion(4)} className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#171717] p-6 text-white md:col-span-2 md:p-7">
            <div><RotateCcw size={20} strokeWidth={1.5}/><h3 className="mt-5 text-xl tracking-tight">Take another run.</h3><p className="mt-2 text-sm leading-relaxed text-white/60">Practice a weak turn again, or start a new session with the same brief.</p></div>
            <div className="mt-7 flex items-center justify-between border-t border-white/20 pt-4 text-sm"><span>Next practice</span><ArrowUpRight size={17}/></div>
          </motion.article>
        </div>
</div>
    </section>
  );
}
