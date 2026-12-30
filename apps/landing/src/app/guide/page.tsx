import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { GUIDES, readingMinutes } from "@/content/guides";
import { FinalCta } from "@/features/home/final-cta";
import { formatLongDate } from "@/lib/dates";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Guide per le società sportive",
  description:
    "Metodi pratici per gestire certificati medici, convocazioni e il passaggio da Excel e WhatsApp a un gestionale, scritti per i volontari delle società.",
  path: "/guide",
});

export default function GuideIndexPage() {
  return (
    <>
      <Container className="flex flex-col gap-12 pb-16 pt-12 md:pt-16">
        <Reveal>
          <SectionHeading
            as="h1"
            title="Guide per chi gestisce una società sportiva"
            highlight="chi gestisce"
            description="Metodi pratici che puoi usare da domani, con SuiteASD o con un foglio di calcolo."
            className="max-w-3xl"
          />
        </Reveal>

        <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          {GUIDES.map((guide) => (
            <li key={guide.slug} className="border-t border-line pt-6">
              <Reveal className="flex h-full flex-col gap-3">
                <h2 className="text-lg font-extrabold leading-snug tracking-title text-fg">
                  <Link href={`/guide/${guide.slug}`} className="hover:text-primary-fg hover:underline">
                    {guide.heading}
                  </Link>
                </h2>
                <p className="text-base text-fg-muted">{guide.description}</p>
                <p className="text-sm text-fg-subtle">
                  <time dateTime={guide.updatedAt}>{formatLongDate(guide.updatedAt)}</time>, {readingMinutes(guide)} minuti di lettura
                </p>
                <Link
                  href={`/guide/${guide.slug}`}
                  aria-label={`Leggi la guida: ${guide.heading}`}
                  className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary-fg hover:underline"
                >
                  Leggi la guida
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>

      <FinalCta />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "SuiteASD", path: "/" },
          { name: "Guide", path: "/guide" },
        ])}
      />
    </>
  );
}
