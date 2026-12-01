import { cn } from "@/lib/utils";

import type { LandingScene } from "./landing-scenes";

function verdictFor(value: number) {
  if (value < 45) return "thin";
  if (value < 65) return "mixed";
  return "held";
}

function Bubble({
  side,
  children,
}: {
  side: "you" | "them";
  children: string;
}) {
  const yours = side === "you";
  return (
    <div className={cn("flex", yours ? "justify-end" : "justify-start")}>
      <p
        className={cn(
          "max-w-[85%] rounded-[18px] px-3.5 py-2 text-[13px] leading-snug md:text-sm",
          yours
            ? "bg-white/18 text-white/95"
            : "bg-white text-[#1a1a1a] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.45)]",
        )}
      >
        {children}
      </p>
    </div>
  );
}

export function LandingShowcase({ scene }: { scene: LandingScene }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <article className="landing-room relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[24px] p-6 md:min-h-[500px] md:p-8">
        <div className="flex flex-col gap-3 pt-8 md:pt-12">
          <Bubble side="you">{scene.you}</Bubble>
          <Bubble side="them">{scene.them}</Bubble>
          <Bubble side="you">{scene.youAgain}</Bubble>
        </div>
        <div className="mt-10 max-w-[36rem]">
          <h3 className="text-[1.65rem] font-normal leading-tight tracking-[-0.03em] text-white md:text-[2rem]">
            {scene.caption}
          </h3>
          <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-white/70">
            {scene.body}
          </p>
        </div>
      </article>

      <article className="flex min-h-[420px] flex-col justify-between rounded-[24px] bg-[var(--wiora-mist)] p-6 md:min-h-[500px] md:p-8">
        <div className="rounded-[20px] bg-[var(--wiora-paper)] p-4 landing-whisper md:p-5">
          <p className="w-full text-[13px] leading-snug text-[var(--wiora-mute)]">
            “{scene.them}”
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[12px] text-[var(--wiora-ash)]">This turn</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--wiora-ink)]">
                {scene.reportWrong}
              </p>
            </div>
            <div className="border-[var(--wiora-rule)] sm:border-l sm:pl-4">
              <p className="text-[12px] text-[var(--wiora-ash)]">Needed</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--wiora-ink)]">
                {scene.reportNeed}
              </p>
            </div>
          </div>
          <ul className="mt-5 flex flex-col gap-2.5 border-t border-[var(--wiora-rule)] pt-4">
            {scene.scores.map((row) => (
              <li
                key={row.label}
                className="flex items-baseline gap-2 text-[13px]"
              >
                <span className="shrink-0 text-[var(--wiora-mute)]">{row.label}</span>
                <span
                  aria-hidden
                  className="h-[7px] min-w-8 flex-1 self-center"
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='7' viewBox='0 0 10 7'%3E%3Cpath d='M0 6 L2.5 1 L5 6 L7.5 1 L10 6' fill='none' stroke='%239a958c' stroke-width='1'/%3E%3C/svg%3E\")",
                    backgroundRepeat: "repeat-x",
                    backgroundPosition: "center",
                  }}
                />
                <span className="shrink-0 text-[var(--wiora-ink)]">
                  {verdictFor(row.value)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7 max-w-[36rem]">
          <h3 className="text-[1.65rem] font-normal leading-tight tracking-[-0.03em] md:text-[2rem]">
            The record
          </h3>
          <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[var(--wiora-mute)]">
            After you hang up: what went wrong, why, and what to practice
            next. Transcript, recording, moments, and Ask sit beside it.
          </p>
        </div>
      </article>
    </div>
  );
}
