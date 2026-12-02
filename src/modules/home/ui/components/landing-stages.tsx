"use client";

import { useState, type ReactNode } from "react";
import { CheckIcon, FileTextIcon, MicIcon, PaperclipIcon } from "lucide-react";

import FeaturesWithPanel, { type FeatureItem } from "@/components/ui/features-with-panel";

import { cn } from "@/lib/utils";
import { landingScenes } from "./landing-scenes";

const researchSteps = [
  { label: "Reading what you gave", detail: "The context you wrote, and a file only if you added one." },
  { label: "Public research", detail: "News, filings, interviews, and company pages already on the internet." },
  { label: "Writing the brief", detail: "Known, unknown, and how they will sit." },
];

const situations = [
  {
    id: "job",
    label: "Job interview",
    fields: [
      { k: "Company", v: "Northline" },
      { k: "Role", v: "AI Generalist Intern" },
    ],
    documents: ["Resume.pdf", "Job description", "Deck.pdf"],
    known: [
      "Series A, raising $8M this cycle",
      "Two enterprise logos in a paid pilot",
      "This intern role is open on their careers page",
    ],
    unknown: [
      "Who else is in the intern round",
      "Whether they weigh projects over internships",
      "Whether this interviewer saw your deck",
    ],
    room: [
      { beat: "Opens", value: "Warm. They give you the floor: walk them through a project you owned. They let you pick." },
      { beat: "Then", value: "They lock onto one decision in that project. Who it hit. What you would own if it failed. They will not change the subject." },
      { beat: "If you recap", value: "They cut the recap. They ask the same question quieter. They want the call you made, not the loop you sat in." },
    ],
  },
  {
    id: "pitch",
    label: "Investor pitch",
    fields: [
      { k: "Fund", v: "Halden Capital" },
      { k: "Round", v: "Series A · $8M" },
    ],
    documents: ["Deck.pdf", "Metrics.csv", "Data room"],
    known: [
      "Thesis is B2B workflow, not another copilot",
      "They led two similar rounds last year",
      "Public interview: they want proof over story",
    ],
    unknown: [
      "Who else is in this round",
      "Whether they already passed once",
      "How they treat intern-heavy founding teams",
    ],
    room: [
      { beat: "Opens", value: "They let the story run for one slide. They nod. They do not interrupt yet." },
      { beat: "Then", value: "Who already paid? They stay on that number. Market and category get no air." },
      { beat: "If you recap", value: "They talk over you. They want a customer, a figure, then silence - so you have to fill it." },
    ],
  },
  {
    id: "sales",
    label: "Sales call",
    fields: [
      { k: "Client", v: "Northline Ops" },
      { k: "Product", v: "Live practice for enablement" },
    ],
    documents: ["Proposal.pdf", "Pricing", "Case study"],
    known: [
      "Legal is already on the thread",
      "They asked for a six-week live date",
      "They take notes in a competitor today",
    ],
    unknown: [
      "Who actually owns budget",
      "How long procurement sits on a redline",
      "Whether the champion can sign",
    ],
    room: [
      { beat: "Opens", value: "Friendly. Timeline first. They talk as if the deal is already happening." },
      { beat: "Then", value: "Procurement and legal arrive in one sentence. The six-week date is now a question, not a plan." },
      { beat: "If you re-trade", value: "They take the concession. The date does not come back. They wait to see if you notice." },
    ],
  },
  {
    id: "negotiation",
    label: "Negotiation",
    fields: [
      { k: "Counterparty", v: "Northline Legal" },
      { k: "Subject", v: "Phase-two fee" },
    ],
    documents: ["Contract.pdf", "Redlines", "Term sheet"],
    known: [
      "They want a Friday start",
      "Second phase was inside the first quote",
      "Their budget for this year is frozen",
    ],
    unknown: [
      "Their walk-away number",
      "Who can approve an optional phase",
      "Whether the Friday date is real leverage",
    ],
    room: [
      { beat: "Opens", value: "They agree the start date is movable. They sound like the reasonable one in the room." },
      { beat: "Then", value: "They fold phase two into this fee as if it were already implied. Priced, or optional - they make you say it." },
      { beat: "If you gift the date", value: "They take it. The option is still unpaid. The room does not remind you." },
    ],
  },
] as const;

function WorkflowPreview({ title, situation, children }: {
  title: string;
  situation: string;
  children: ReactNode;
}) {
  return (
    <div className="landing-workflow-glass rounded-[18px] p-5 sm:p-6 lg:min-h-[520px] lg:p-7">
      <header className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--wiora-rule)] pb-4">
        <p className="text-base font-medium tracking-tight">{title}</p>
        <p className="rounded-md border border-[var(--wiora-rule)] px-2.5 py-1 text-[11px] text-[var(--wiora-mute)]">{situation}</p>
      </header>
      <div className="landing-workflow-content">
        {children}
      </div>
    </div>
  );
}

export function LandingStages() {
  const [active, setActive] = useState<(typeof situations)[number]["id"]>("job");
  const situation = situations.find((item) => item.id === active) ?? situations[0];
  const scene = landingScenes.find((item) => item.id === (active === "job" ? "interview" : active)) ?? landingScenes[0];
  const items: FeatureItem[] = [
    {
      id: "details",
      surface: "landing-research",
      title: "Describe the situation",
      description: "Who you’re meeting, what it’s about, and what you want. Add a file if it helps. Saving a draft spends nothing.",
      content: (
        <WorkflowPreview title="Your preparation" situation={situation.label}>
          <p className="mb-5 text-[1.5rem] leading-tight tracking-tight">Start with the conversation you have coming.</p>
          <dl className="divide-y divide-[var(--wiora-rule)] rounded-2xl border border-[var(--wiora-rule)] bg-[var(--wiora-paper)] px-4">
            {situation.fields.map((field) => (
              <div key={field.k} className="grid grid-cols-[minmax(5rem,1fr)_2fr] gap-4 py-4">
                <dt className="text-xs text-[var(--wiora-mute)]">{field.k}</dt>
                <dd className="text-sm">{field.v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 rounded-2xl border border-dashed border-[var(--wiora-rule)] p-4">
            <p className="flex items-center gap-2 text-xs text-[var(--wiora-mute)]"><PaperclipIcon aria-hidden className="size-3.5" />Optional context</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {situation.documents.map((file) => (
                <li key={file} className="flex items-center gap-1.5 rounded-md border border-[var(--wiora-rule)] bg-[var(--wiora-paper)] px-2 py-1.5 text-xs">
                  <FileTextIcon aria-hidden className="size-3.5 text-[var(--wiora-mute)]" />{file}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-[var(--wiora-mute)]">A resume, deck, or contract can add context. You can also start with just the details.</p>
        </WorkflowPreview>
      ),
    },
    {
      id: "research",
      surface: "landing-ember",
      title: "Let Wiora do the research",
      description: "Wiora reads your context and relevant public sources. Starting research uses one preparation credit.",
      content: (
        <WorkflowPreview title="Research" situation={situation.label}>
          <div>
            <div>
              <p className="text-[1.5rem] tracking-tight">A closer look at the other side.</p>
              <ol className="mt-7 space-y-6">
                {researchSteps.map((step, index) => (
                  <li key={step.label} className="flex gap-3">
                    <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-white/70" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{step.label}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-white/75">{step.detail}</p>
                      {index === 1 && <div aria-hidden className="mt-3 h-px max-w-64 overflow-hidden bg-white/20"><div className="research-fill h-px bg-white/80" /></div>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </WorkflowPreview>
      ),
    },
    {
      id: "brief",
      surface: "landing-soft-cool",
      title: "Make the brief yours",
      description: "See what’s known and what’s still open. Correct the brief before you join. It guides who the counterpart will play.",
      content: (
        <WorkflowPreview title="The brief" situation={situation.label}>
          <p className="mb-5 text-[1.5rem] leading-tight tracking-tight">A brief you can make your own.</p>
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[var(--wiora-mute)]">What we found</p>
              <ul className="mt-3 space-y-3">
                {situation.known.map((fact) => (
                  <li key={fact} className="flex gap-2.5 text-sm leading-relaxed"><CheckIcon aria-hidden className="mt-1 size-3.5 shrink-0 text-[var(--wiora-mute)]" />{fact}</li>
                ))}
              </ul>
            </div>
            <div className="border-t border-[var(--wiora-rule)] pt-5">
              <p className="text-xs font-medium text-[var(--wiora-mute)]">Still open</p>
              <ul className="mt-3 list-disc space-y-2.5 pl-4 text-[13px] leading-relaxed text-[var(--wiora-mute)]">
                {situation.unknown.map((fact) => <li key={fact}>{fact}</li>)}
              </ul>
            </div>
          </div>
        </WorkflowPreview>
      ),
    },
    {
      id: "interview",
      surface: "landing-close",
      title: "Step into the room",
      description: "Your AI counterpart greets in role and responds to what you say. Each live session uses one interview credit.",
      content: (
        <WorkflowPreview title="How the room will feel" situation={situation.label}>
          <p className="mb-5 text-[1.5rem] leading-tight tracking-tight">Meet the person across from you.</p>
          <ol className="space-y-5">
            {situation.room.map((beat, index) => (
              <li key={beat.beat} className="grid grid-cols-[1.5rem_1fr] gap-3">
                <span aria-hidden className="mt-0.5 flex size-6 items-center justify-center rounded-full border border-[var(--wiora-rule)] text-[11px] text-[var(--wiora-mute)]">{index + 1}</span>
                <div>
                  <p className="text-xs font-medium">{beat.beat}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--wiora-mute)]">{beat.value}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 flex items-center gap-2 border-t border-[var(--wiora-rule)] pt-4 text-xs text-[var(--wiora-mute)]"><MicIcon aria-hidden className="size-3.5" />A live voice conversation, shaped by your brief.</p>
        </WorkflowPreview>
      ),
    },
    {
      id: "report",
      surface: "landing-report",
      title: "Leave with something to work on",
      description: "Review what happened, why it mattered, and what to practice next. Your transcript, recording, moments, and Ask stay with the session.",
      content: (
        <WorkflowPreview title="Your session report" situation={situation.label}>
          <blockquote className="text-[1.5rem] leading-snug tracking-tight">“{scene.them}”</blockquote>
          <dl className="mt-6 space-y-5 border-t border-[var(--wiora-rule)] pt-5">
            <div><dt className="text-xs text-[var(--wiora-mute)]">This turn</dt><dd className="mt-1.5 text-sm leading-relaxed">{scene.reportWrong}</dd></div>
            <div><dt className="text-xs text-[var(--wiora-mute)]">What a stronger answer needed</dt><dd className="mt-1.5 text-sm leading-relaxed">{scene.reportNeed}</dd></div>
          </dl>
          <ul className="mt-6 divide-y divide-[var(--wiora-rule)] border-t border-[var(--wiora-rule)]">
            {scene.scores.map((score) => (
              <li key={score.label} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--wiora-mute)]">{score.label}</span>
                <span>{score.value < 45 ? "Needs practice" : score.value < 65 ? "Mixed" : "Held up"}</span>
              </li>
            ))}
          </ul>
        </WorkflowPreview>
      ),
    },
  ];

  return (
    <section id="workflow" className="scroll-mt-24">
      <div className="landing-shell py-16 md:py-24">
        <header className="mb-6 md:mb-10">
          <h2 className="landing-section-title">From the situation to the room.</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--wiora-mute)] md:text-base">
            Every account starts with ten free preparations. Bring the conversation
            you have coming. Wiora helps you prepare, practice, and see what to work on next.
          </p>
        </header>
        <FeaturesWithPanel
          items={items}
          toolbar={(
            <div role="group" aria-label="Example situation" className="inline-flex max-w-full flex-wrap gap-1 rounded-2xl bg-[#eeece8] p-1">
              {situations.map((item) => (
                <button key={item.id} type="button" aria-pressed={active === item.id} onClick={() => setActive(item.id)} className={cn(
                  "rounded-xl px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--wiora-ink)]",
                  active === item.id ? "bg-[var(--wiora-paper)] text-[var(--wiora-ink)]" : "text-[var(--wiora-mute)] hover:text-[var(--wiora-ink)]",
                )}>{item.label}</button>
              ))}
            </div>
          )}
        />
      </div>
    </section>
  );
}
