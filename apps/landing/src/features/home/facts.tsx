import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { AUTOMATIONS } from "@/content/features";
import { formatPrice, PLANS } from "@/content/pricing";

const SOCIETY_PRICE = PLANS.find((plan) => plan.featured)?.priceEuro ?? 0;

// Read from the same sources as the pricing and features pages, so a number here cannot contradict them.
const FACTS = [
  { value: formatPrice(SOCIETY_PRICE), label: "all'anno per tutta la società" },
  { value: String(AUTOMATIONS.length), label: "automazioni che lavorano per te" },
  { value: formatPrice(0), label: "per provare con una squadra" },
] as const;

/** Three numbers of the offer, in plain columns under the first screen. */
export function Facts() {
  return (
    <section aria-label="L'offerta in tre numeri" className="pb-8 pt-4">
      <Container>
        <Reveal>
          <dl className="grid grid-cols-3 divide-x divide-line border-y border-line">
            {FACTS.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1 px-3 py-6 first:pl-0 last:pr-0 sm:px-8 sm:py-8">
                <dt className="order-2 text-sm text-fg-muted sm:text-base">{fact.label}</dt>
                <dd className="order-1 text-2xl font-extrabold tracking-title text-fg sm:text-4xl">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}
