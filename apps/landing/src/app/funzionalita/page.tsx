import { JsonLd } from "@/components/json-ld";
import { AutoMark } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { TOPICS } from "@/content/features";
import { TopicSection } from "@/features/funzionalita/topic-section";
import { FinalCta } from "@/features/home/final-cta";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Funzionalità del gestionale per società sportive",
  description:
    "Tesserati, certificati medici, quote, convocazioni, classifiche, arbitri, divise e dieci automazioni: tutto quello che SuiteASD fa per la tua società sportiva.",
  path: "/funzionalita",
});

export default function FunzionalitaPage() {
  return (
    <>
      <Container className="flex flex-col gap-8 pb-12 pt-12 md:pt-16">
        <Reveal className="flex flex-col gap-5">
          <SectionHeading
            as="h1"
            title="Funzionalità del gestionale per la tua società sportiva"
            highlight="gestionale"
            description="Sei argomenti, tutto quello che serve a una società. Ogni cosa che vedi qui è nella piattaforma oggi."
            className="max-w-3xl"
          />
          <p className="flex flex-wrap items-center gap-3 text-base text-fg-muted">
            <AutoMark />
            Il lampo segna le funzioni che l&apos;app fa da sola.
          </p>
        </Reveal>
        <nav aria-label="In questa pagina">
          <ul className="flex flex-wrap gap-2">
            {TOPICS.map((topic) => (
              <li key={topic.id}>
                <a
                  href={`#${topic.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-surface px-5 text-sm font-bold text-fg transition-colors duration-200 hover:border-primary hover:text-primary-fg"
                >
                  {topic.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      {TOPICS.map((topic, index) => (
        <TopicSection key={topic.id} topic={topic} tinted={index % 2 === 0} />
      ))}

      <FinalCta />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "SuiteASD", path: "/" },
          { name: "Funzionalità", path: "/funzionalita" },
        ])}
      />
    </>
  );
}
