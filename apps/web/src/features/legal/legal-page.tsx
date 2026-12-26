"use client";

import { FileX2, Printer } from "lucide-react";
import Link from "next/link";
import { Alert, Button, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import type { LegalSlug } from "@/config/legal-links";
import { formatDateOnly } from "@/features/tesserati/document-format";
import { describeError } from "@/lib/api";
import { useLegalPage, useLegalVersions, type LegalContext } from "./api";
import { LegalText } from "./legal-text";

function Versions({ slug, shown }: { slug: LegalSlug; shown: string }) {
  const versions = useLegalVersions(slug);
  const others = (versions.data ?? []).filter((item) => item.version !== shown);
  if (others.length === 0) return null;
  return (
    <nav aria-label="Altre versioni" className="border-t border-line pt-4 text-sm print:hidden">
      <h2 className="font-semibold text-fg">Altre versioni</h2>
      <ul className="mt-2 flex flex-col gap-1">
        {others.map((item) => (
          <li key={item.version}>
            <Link
              href={item.current ? `/${slug}` : `/${slug}?versione=${encodeURIComponent(item.version)}`}
              className="font-medium text-primary-fg underline underline-offset-2"
            >
              Versione {item.version}, {formatDateOnly(item.publishedOn)}
              {item.current ? " (in vigore)" : ""}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export interface LegalPageViewProps {
  slug: LegalSlug;
  /** An older version to read; the one in force when absent. */
  version?: string;
  context?: LegalContext;
}

/** Public page of a legal text, with its older versions. Printing it from the browser also gives the PDF. */
export function LegalPageView({ slug, version, context }: LegalPageViewProps) {
  const page = useLegalPage(slug, { ...context, version });

  if (page.isLoading) {
    return (
      <div role="status" aria-label="Caricamento del testo" className="flex flex-col gap-4">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    );
  }
  if (page.error?.status === 404) {
    return <EmptyState icon={FileX2} title="Testo non trovato" description="Questa versione non esiste. Apri la pagina dal piè di pagina per leggere quella in vigore." />;
  }
  if (page.error) return <ErrorState message={describeError(page.error)} onRetry={() => void page.refetch()} />;
  if (!page.data) return null;

  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-xl font-semibold leading-tight tracking-title text-fg sm:text-2xl">{page.data.title}</h1>
        {page.data.current ? null : <Alert tone="info">Stai leggendo una versione precedente, che non è più in vigore.</Alert>}
        <div className="print:hidden">
          <Button variant="secondary" size="sm" leftIcon={<Printer />} onClick={() => window.print()}>
            Stampa o salva in PDF
          </Button>
        </div>
      </header>
      <LegalText body={page.data.body} />
      <Versions slug={slug} shown={page.data.version} />
    </article>
  );
}
