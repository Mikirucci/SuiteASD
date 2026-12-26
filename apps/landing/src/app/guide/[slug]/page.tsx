import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Container } from "@/components/ui/container";
import { GUIDES, guideBySlug, readingMinutes } from "@/content/guides";
import { FinalCta } from "@/features/home/final-cta";
import { GuideBody } from "@/features/guide/guide-body";
import { formatLongDate } from "@/lib/dates";
import { pageMetadata } from "@/lib/seo";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structured-data";

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guide/${guide.slug}`,
    article: { publishedTime: guide.publishedAt, modifiedTime: guide.updatedAt },
  });
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) notFound();

  const others = GUIDES.filter((other) => other.slug !== guide.slug);

  return (
    <>
      <Container className="pb-16 pt-10 md:pt-14">
        <article className="mx-auto flex max-w-3xl flex-col gap-8">
          <nav aria-label="Percorso" className="text-sm text-fg-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/guide" className="inline-flex min-h-11 items-center hover:text-fg hover:underline">
                  Guide
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-fg">
                {guide.title}
              </li>
            </ol>
          </nav>

          <header className="flex flex-col gap-4">
            <h1 className="text-2xl font-extrabold leading-tight tracking-title text-fg sm:text-3xl">{guide.heading}</h1>
            <p className="text-sm text-fg-subtle">
              Aggiornata il <time dateTime={guide.updatedAt}>{formatLongDate(guide.updatedAt)}</time>, {readingMinutes(guide)}{" "}
              minuti di lettura
            </p>
            <p className="text-lg leading-8 text-fg-muted">{guide.intro}</p>
          </header>

          <GuideBody blocks={guide.body} />

          <aside aria-labelledby="altre-guide" className="mt-6 flex flex-col gap-2 border-t border-line pt-8">
            <h2 id="altre-guide" className="text-base font-extrabold text-fg">
              Altre guide
            </h2>
            <ul className="flex flex-col">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link href={`/guide/${other.slug}`} className="inline-flex min-h-11 items-center text-base font-semibold text-primary-fg hover:underline">
                    {other.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </article>
      </Container>

      <FinalCta />

      <JsonLd data={articleJsonLd(guide)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "SuiteASD", path: "/" },
          { name: "Guide", path: "/guide" },
          { name: guide.title, path: `/guide/${guide.slug}` },
        ])}
      />
    </>
  );
}
