import { Check } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import { CtaLink } from "@/components/ui/cta-link";
import { formatPrice, PLANS } from "@/content/pricing";
import { cn } from "@/lib/cn";

/** `headingLevel` follows the page: h2 when the plans come straight after the h1, h3 under a section heading. */
export function PricingPlans({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {PLANS.map((plan) => (
        <section
          key={plan.id}
          aria-labelledby={`piano-${plan.id}`}
          className={cn(
            "flex flex-col gap-6 rounded-xl bg-surface p-6 sm:p-8",
            plan.featured ? "border-2 border-primary shadow-raised" : "border border-line",
          )}
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <Heading id={`piano-${plan.id}`} className="text-lg font-extrabold tracking-title text-fg">
                {plan.name}
              </Heading>
              {plan.listPriceEuro ? <Chip tone="brand">PROMO</Chip> : null}
            </div>
            <p className="text-base text-fg-muted">{plan.audience}</p>
          </div>

          <p className="flex flex-wrap items-baseline gap-2">
            <span className="text-4xl font-extrabold tracking-title text-fg">{formatPrice(plan.priceEuro)}</span>
            {plan.priceEuro > 0 ? <span className="text-base text-fg-muted">all&apos;anno</span> : null}
            {plan.listPriceEuro ? (
              <span className="text-lg text-fg-muted">
                <span className="sr-only">invece di </span>
                <s>{formatPrice(plan.listPriceEuro)}</s>
              </span>
            ) : null}
          </p>

          <ul className="flex flex-col gap-3">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-3 text-base text-fg">
                <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-mint-600" strokeWidth={3} />
                {feature}
              </li>
            ))}
          </ul>

          <CtaLink variant={plan.featured ? "primary" : "secondary"} className="mt-auto w-full" />
        </section>
      ))}
    </div>
  );
}
