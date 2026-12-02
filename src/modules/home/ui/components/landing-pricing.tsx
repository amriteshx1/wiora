"use client";

import Link from "next/link";
import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/modules/home/ui/components/landing-ui";

export type LandingPlan = {
  id: string;
  name: string;
  description: string | null;
  benefits: string[];
  badge: string | null;
  highlighted: boolean;
  priceLabel: string;
  priceSuffix: string;
};

export function LandingPricing({ plans }: { plans: LandingPlan[] }) {
  return (
    <section id="credits" className="landing-section-spacing scroll-mt-24">
      <div className="landing-shell flex flex-col gap-12 md:gap-14">
        <Reveal className="text-center">
          <h2 className="landing-section-title">Credits, not a subscription</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--wiora-mute)] md:text-base">
            Ten free preparations to start. Buy a pack when you are ready to sit in the room.
          </p>
        </Reveal>

        <div className="landing-pricing-grid">
          {plans.map((plan) => (
            <article key={plan.id} className="landing-plan" data-plan={plan.id} data-featured={plan.highlighted || undefined}>
              <header className="landing-plan-header">
                <h3 className="landing-plan-name">{plan.name}</h3>
                {plan.badge ? <p className="landing-plan-badge"><span>{plan.badge}</span></p> : null}
              </header>

              <div>
                <p className="landing-plan-price">
                  {plan.priceLabel}
                  {plan.priceSuffix ? <span>{plan.priceSuffix}</span> : null}
                </p>
                {plan.description ? <p className="landing-plan-description">{plan.description}</p> : null}
              </div>

              {plan.benefits.length > 0 ? (
                <ul className="landing-plan-benefits">
                  {plan.benefits.map((feature, index) => (
                    <li key={`${index}-${feature}`}>
                      <span><CheckIcon aria-hidden="true" /></span>
                      {feature}
                    </li>
                  ))}
                </ul>
              ) : null}

              <Button asChild variant="ghost" className="landing-plan-cta">
                <Link href="/sign-up" aria-label={`Start preparing with ${plan.name}`}>Start preparing</Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
