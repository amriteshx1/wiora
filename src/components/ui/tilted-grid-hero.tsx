"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const SLICES = 16;
const CAMERA = 1.6;
const MAX_WIDTH = 55;

function arc(bend: number) {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

function measure(width: number, height: number, tile: number, aspect: number, gap: number, bend: number) {
  const h = Math.min(tile / 100 * height, MAX_WIDTH / 100 * width / aspect);
  const radius = width * arc(bend);
  if (!(h > 0) || !(radius > 0)) return { columns: 2, sweep: 0, unit: 0, limit: 0 };
  const degrees = (radians: number) => radians * 180 / Math.PI;
  const unit = degrees(h / radius);
  const pitch = (aspect + gap / 100) * unit;
  const limit = degrees(bend) + aspect * unit / 2;
  const columns = Math.min(60, Math.max(2, Math.ceil(2 * limit / pitch)));
  const round = (n: number) => +n.toFixed(4);
  const sweep = round(columns * pitch / 2);
  return { columns, sweep, unit: round(unit), limit: round(Math.min(sweep, limit)) };
}

export type TiltedGridImage = { src: string; alt?: string };

export type TiltedGridHeroProps = {
  images?: TiltedGridImage[];
  speed?: number;
  tileHeight?: number;
  aspectRatio?: number;
  gap?: number;
  axis?: number;
  curve?: number;
  fade?: number;
  /** Render native cards instead of the decorative image strips. */
  renderTile?: (index: number, sequence: number) => React.ReactNode;
  itemCount?: number;
  paused?: boolean;
  children?: React.ReactNode;
  className?: string;
};

export function TiltedGridHero({
  images,
  speed = 4,
  tileHeight = 26,
  aspectRatio = 16 / 9,
  gap = 6,
  axis = 56,
  curve = 80,
  fade = 12,
  renderTile,
  itemCount,
  paused = false,
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & TiltedGridHeroProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const orbit = `tgh-orbit-${id}`;
  const tile = `tgh-tile-${id}`;
  const bend = Math.min(85, Math.max(5, curve)) * Math.PI / 180;
  const pace = Math.max(0.5, speed);
  const aspect = Math.max(0.1, aspectRatio);
  const [layout, setLayout] = React.useState<ReturnType<typeof measure> | null>(null);
  const [shown, setShown] = React.useState<Record<number, number>>({});

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const next = measure(Math.round(width), Math.round(height), tileHeight, aspect, Math.max(0, gap), bend);
      setLayout((previous) =>
        previous?.columns === next.columns && previous.sweep === next.sweep &&
        previous.unit === next.unit && previous.limit === next.limit ? previous : next,
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [tileHeight, aspect, gap, bend]);

  React.useEffect(() => {
    for (const { src } of images ?? []) new Image().src = src;
  }, [images]);

  const { columns, sweep, unit, limit } = layout ?? measure(1200, 560, tileHeight, aspect, gap, bend);
  const u = (n: number) => `calc(${+n.toFixed(4)} * min(${tileHeight}cqh, ${+(MAX_WIDTH / aspect).toFixed(4)}cqw))`;
  const radius = `${+(100 * arc(bend)).toFixed(3)}cqw`;
  const turn = (degrees: number) => `translateZ(${radius}) rotateY(${+degrees.toFixed(4)}deg) translateZ(-${radius})`;
  const hide = +((sweep - limit) / (2 * sweep || 1) * 100).toFixed(4);
  const css = `
    @keyframes ${orbit} {
      from { transform: ${turn(-sweep)}; }
      to { transform: ${turn(sweep)}; }
      0%, ${hide}%, ${100 - hide}%, 100% { visibility: hidden; }
      ${hide + 0.001}%, ${100 - hide - 0.001}% { visibility: visible; }
    }
    @media (prefers-reduced-motion: reduce) {
      .${tile} { animation-play-state: paused; }
    }
    [data-orbit-paused='true'] .${tile} { animation-play-state: paused; }
  `;
  const duration = columns * pace;
  const share = aspect / SLICES;
  const count = Math.max(1, itemCount ?? images?.length ?? 0);
  const edge = Math.min(49, Math.max(0, fade));
  const mask = `linear-gradient(90deg,transparent,#000 ${edge}%,#000 ${100 - edge}%,transparent)`;

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)} {...props} data-orbit-paused={paused} style={{ containerType: "size", ...props.style }}>
      <style>{css}</style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none"
        style={{
          opacity: layout ? 1 : 0,
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        <div className="absolute inset-0" style={{
          perspective: `${+(100 * arc(bend) * CAMERA).toFixed(3)}cqw`,
          perspectiveOrigin: `50% ${axis}%`,
        }}>
        {Array.from({ length: columns }, (_, index) => {
          const first = columns - 1 - index;
          const sequence = shown[index] ?? first;
          const item = sequence % count;
          const image = images?.[item];
          return (
            <div
              key={index}
              className={cn(tile, "absolute")}
              style={{
                left: `calc(50% - ${u(aspect / 2)})`,
                top: `calc(${axis}% - ${u(0.5)})`,
                width: u(aspect),
                height: u(1),
                transformStyle: renderTile ? "flat" : "preserve-3d",
                backfaceVisibility: renderTile ? "hidden" : undefined,
                animationName: orbit,
                animationDuration: `${duration}s`,
                animationTimingFunction: "linear",
                animationDelay: `${-index * pace}s`,
                animationIterationCount: "infinite",
              } as React.CSSProperties}
              onAnimationIteration={(event) => {
                if (event.target !== event.currentTarget) return;
                const lap = Math.round(event.elapsedTime / duration);
                setShown((previous) => ({ ...previous, [index]: lap * columns + first }));
              }}
            >
              {renderTile ? renderTile(item, sequence) : Array.from({ length: SLICES }, (_, slice) => (
                <div
                  key={slice}
                  className={cn("absolute top-0 overflow-hidden bg-muted", slice === 0 && "rounded-l-lg", slice === SLICES - 1 && "rounded-r-lg")}
                  style={{
                    left: u((aspect - share) / 2),
                    width: slice === SLICES - 1 ? u(share) : `calc(${u(share)} + 1px)`,
                    height: u(1),
                    transform: turn((aspect / 2 - (slice + 0.5) * share) * unit),
                  }}
                >
                  {image && (
                    // The image is split across curved facets that share its full dimensions.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image.src} alt={slice === 0 ? image.alt ?? "" : ""} draggable={false} className="absolute top-0 max-w-none object-cover" style={{ left: u(-slice * share), width: u(aspect), height: u(1) }} />
                  )}
                </div>
              ))}
            </div>
          );
        })}
        </div>
      </div>
      {children}
    </div>
  );
}

export default TiltedGridHero;
