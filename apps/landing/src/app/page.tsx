import type { Metadata } from "next";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { GENERAL_FAQ } from "@/content/faq";
import { PLANS, SOCIETY_MEMBER_LIMIT } from "@/content/pricing";
import { FinalCta } from "@/features/home/final-cta";
import { Hero } from "@/features/home/hero";
import { Questions } from "@/features/home/questions";
import { Roles } from "@/features/home/roles";
import { Sports } from "@/features/home/sports";
import { Start } from "@/features/home/start";
import { Topics } from "@/features/home/topics";
import { Week } from "@/features/home/week";
import { PricingPlans } from "@/features/pricing/pricing-plans";
import { pageMetadata } from "@/lib/seo";
import { faqJsonLd, softwareApplicationJsonLd } from "@/lib/structured-data";

const SOCIETY_PRICE = PLANS.find((plan) => plan.featured)?.priceEuro ?? 0;

export const metadata: Metadata = pageMetadata({
  title: "SuiteASD, il gestionale per società sportive",
  description:
    `Convocazioni, certificati, quote e ricevute partono da sole. Il gestionale per la tua società sportiva a ${SOCIETY_PRICE} € l'anno per tutta la società, una squadra è gratis.`,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Questions />
      <Roles />
      <Week />
      <Topics />
      <Sports />

      <section id="costi" aria-labelledby="prezzi" className="pb-20 pt-4 md:pb-28">
        <Container className="flex flex-col gap-12">
          <Reveal>
            <SectionHeading
              id="prezzi"
              title="Un prezzo fisso per tutta la società"
              highlight="prezzo fisso"
              description={`Una squadra è gratis. Per tutta la società paghi una volta l'anno, fino a ${SOCIETY_MEMBER_LIMIT} tesserati.`}
              className="max-w-2xl"
            />
          </Reveal>
          <Reveal>
            <PricingPlans />
          </Reveal>
        </Container>
      </section>

      <Start />

      <section id="domande-frequenti" aria-labelledby="domande" className="py-20 md:py-28">
        <Container className="flex max-w-3xl flex-col gap-10">
          <Reveal>
            <SectionHeading id="domande" title="Le domande che ci fanno più spesso" highlight="più spesso" />
          </Reveal>
          <FaqList items={GENERAL_FAQ} />
        </Container>
      </section>

      <FinalCta />

      <JsonLd data={softwareApplicationJsonLd()} />
      <JsonLd data={faqJsonLd(GENERAL_FAQ)} />
    </>
  );
}
