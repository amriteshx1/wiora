"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface FeatureItem {
  id: string;
  title: string;
  description?: string;
  content: ReactNode;
  surface?: string;
}

interface FeaturesWithPanelProps {
  items: FeatureItem[];
  toolbar?: ReactNode;
  className?: string;
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function FittedPreview({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const box = frame.current;
    const inner = content.current;
    if (!box || !inner) return;
    const resize = () => setScale(Math.min(1, box.clientHeight / Math.max(1, inner.scrollHeight)));
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    observer.observe(inner);
    resize();
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frame} className="absolute inset-0 overflow-hidden">
      <div ref={content} className="origin-top" style={{ transform: `scale(${scale})` }}>{children}</div>
    </div>
  );
}

export default function FeaturesWithPanel({ items, toolbar, className }: FeaturesWithPanelProps) {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const id = useId();
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
  const count = items.length;
  const active = items[Math.min(activeIndex, count - 1)];

  useEffect(() => {
    const element = track.current;
    const panel = pin.current;
    if (!element || !panel || reducedMotion || count === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = parseFloat(getComputedStyle(panel).top) || 0;
      const travel = element.offsetHeight - panel.offsetHeight;
      const progress = Math.min(1, Math.max(0, (top - element.getBoundingClientRect().top) / Math.max(1, travel)));
      element.style.setProperty("--workflow-progress", String(progress));
      setActiveIndex(Math.min(count - 1, Math.floor(progress * count)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    observer.observe(panel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [count, reducedMotion]);

  function selectStep(index: number) {
    const element = track.current;
    const panel = pin.current;
    if (!element || !panel) return;
    setActiveIndex(index);
    if (reducedMotion) return;
    const top = parseFloat(getComputedStyle(panel).top) || 0;
    const travel = element.offsetHeight - panel.offsetHeight;
    window.scrollTo({
      top: element.getBoundingClientRect().top + window.scrollY - top + travel * (index + 0.15) / count,
      behavior: "instant",
    });
  }

  if (!active) return null;

  return (
    <div ref={track} className={cn("landing-workflow-track", className)} style={{ "--workflow-step-count": count } as CSSProperties}>
      <div ref={pin} className="landing-workflow-pin">
        <div className="min-w-0">
          {toolbar && <div className="mb-5">{toolbar}</div>}
          <ol className="grid grid-cols-5 gap-2 lg:flex lg:flex-col lg:gap-5">
            {items.map((item, index) => {
              const selected = index === activeIndex;
              return (
                <li key={item.id} className="relative min-w-0">
                  {index < count - 1 && (
                    <span aria-hidden className="landing-workflow-connector">
                      <span className="landing-workflow-connector-fill" style={{
                        "--step-fill": reducedMotion
                          ? Number(index < activeIndex)
                          : `clamp(0, calc(var(--workflow-progress, 0) * ${count} - ${index}), 1)`,
                      } as CSSProperties} />
                    </span>
                  )}
                  <button
                    id={`${id}-step-${item.id}`}
                    type="button"
                    aria-label={item.title}
                    aria-current={selected ? "step" : undefined}
                    aria-controls={`${id}-preview`}
                    onClick={() => selectStep(index)}
                    className="flex w-full items-start gap-4 rounded-md py-1 text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--wiora-ink)] lg:gap-5"
                  >
                    <span aria-hidden className={cn(
                      "relative z-[1] flex size-8 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums transition-colors lg:mt-1 lg:size-9",
                      index <= activeIndex ? "border-[var(--wiora-ink)] bg-[var(--wiora-ink)] text-[var(--wiora-paper)]" : "border-[var(--wiora-rule)] bg-[var(--wiora-mist)] text-[var(--wiora-mute)]",
                    )}>
                      {index < activeIndex ? <CheckIcon className="size-4" /> : index + 1}
                    </span>
                    <span className={cn("hidden min-w-0 flex-1 transition-opacity lg:block", index <= activeIndex ? "opacity-100" : "opacity-45")}>
                      <span className="landing-workflow-step-title block text-lg font-medium leading-[1.6]">{item.title}</span>
                      {item.description && <span className="mt-1 block text-[13px] font-normal leading-relaxed text-[var(--wiora-mute)]">{item.description}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 lg:hidden">
            <h3 className="landing-workflow-step-title text-lg font-medium leading-[1.6]">{active.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--wiora-mute)]">{active.description}</p>
          </div>
        </div>
        <div className="min-w-0">
          <Card id={`${id}-preview`} role="region" aria-labelledby={`${id}-step-${active.id}`} className="landing-workflow-media relative gap-0 overflow-hidden rounded-[24px] border-[var(--wiora-rule)] bg-[var(--wiora-mist)] p-0 shadow-none">
            <AnimatePresence mode="sync" initial={false}>
              {active.surface && (
                <motion.div
                  key={active.surface}
                  aria-hidden
                  className={`landing-workflow-surface ${active.surface}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeInOut" }}
                />
              )}
            </AnimatePresence>
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={active.id}
                className={cn("absolute z-[1]", active.surface ? "inset-4 sm:inset-5" : "inset-0")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeInOut" }}
              >
                <FittedPreview>{active.content}</FittedPreview>
              </motion.div>
            </AnimatePresence>
          </Card>
          <div aria-hidden className="mt-4 h-px overflow-hidden bg-[var(--wiora-rule)]">
            <div className="h-full origin-left bg-[var(--wiora-ink)]" style={{ transform: `scaleX(clamp(0, calc(var(--workflow-progress, 0) * ${count} - ${activeIndex}), 1))` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
