import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { PRICING_FAQ } from "@/content/faq";
import { formatPrice, PLANS, SOCIETY_MEMBER_LIMIT } from "@/content/pricing";
import { FinalCta } from "@/features/home/final-cta";
import { PricingPlans } from "@/features/pricing/pricing-plans";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, faqJsonLd, softwareApplicationJsonLd } from "@/lib/structured-data";

const society = PLANS.find((plan) => plan.id === "societa");
if (!society) throw new Error("The pricing config has no Società plan");

export const metadata = pageMetadata({
  title: "Prezzi: un abbonamento fisso per tutta la società",
  description: `Il piano Squadra è gratuito, il piano Società costa ${formatPrice(society.priceEuro)} all'anno fissi fino a ${SOCIETY_MEMBER_LIMIT} tesserati. Nessun costo per ogni atleta in più.`,
  path: "/prezzi",
});

export default function PrezziPage() {
  return (
    <>
      <Container className="flex flex-col gap-12 pb-16 pt-12 md:pt-16">
        <Reveal>
          <SectionHeading
            as="h1"
            title="Prezzi di SuiteASD: un abbonamento fisso per tutta la società"
            highlight="abbonamento fisso"
            description="Cominci con una squadra senza pagare. Quando porti dentro tutta la società, un prezzo annuale uguale per tutti, non per ogni atleta."
            className="max-w-3xl"
          />
        </Reveal>
        <PricingPlans headingLevel="h2" />
      </Container>

      <section aria-labelledby="domande-prezzi" className="pb-16 md:pb-24">
        <Container className="flex flex-col gap-10">
          <Reveal>
            <SectionHeading id="domande-prezzi" title="Domande su prezzi e piani" highlight="prezzi e piani" className="max-w-2xl" />
          </Reveal>
          <FaqList items={PRICING_FAQ} />
        </Container>
      </section>

      <FinalCta />

      <JsonLd data={softwareApplicationJsonLd()} />
      <JsonLd data={faqJsonLd(PRICING_FAQ)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "SuiteASD", path: "/" },
          { name: "Prezzi", path: "/prezzi" },
        ])}
      />
    </>
  );
}
