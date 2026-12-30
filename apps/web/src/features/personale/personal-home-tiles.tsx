"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button, Card, Skeleton } from "@/components/ui";
import { feeSummary } from "@/features/quote/format";
import { describeExpiry, expiryTone, missingLabel, summarizeDocuments, type ExpiryTone } from "@/features/tesserati/document-format";
import { useMember } from "@/features/tesserati/api";
import type { DocumentIndicator } from "@/features/tesserati/types";
import { describeError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatDayShort, formatEuro, pluralize } from "@/lib/format";
import { useFeesToPay } from "./api";
import { nearestExpiry } from "./personal-home-model";
import type { Subject } from "./subjects";

const EXPIRY_TEXT: Record<ExpiryTone, string> = {
  danger: "text-danger",
  warning: "text-warning",
  neutral: "text-fg-muted",
};

interface TileProps {
  title: string;
  /** Whose tile it is: only for the accessible names, the name is written once above the pair. */
  name: string | null;
  href: string;
  children: ReactNode;
}

/** One figure of the home: its name, the figure, what it is about. The whole tile leads to the page. */
function Tile({ title, name, href, children }: TileProps) {
  return (
    <Card
      as="section"
      aria-label={name ? `${title} di ${name}` : title}
      className="relative flex min-w-0 flex-col gap-3 p-4 transition-colors duration-150 ease-soft hover:bg-surface-muted/60 sm:p-5"
    >
      <h3 className="flex items-center justify-between gap-2 text-sm font-medium text-fg-muted">
        <Link href={href} className="-my-3 flex min-h-11 flex-1 items-center after:absolute after:inset-0 after:rounded-lg after:content-['']">
          {title}{" "}
          {name ? <span className="sr-only">di {name}</span> : null}
        </Link>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-fg-subtle" />
      </h3>
      <div className="flex flex-col gap-1">{children}</div>
    </Card>
  );
}

const Figure = ({ children }: { children: ReactNode }) => <p className="text-lg font-semibold tracking-title text-fg">{children}</p>;

const Line = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn("break-words text-sm", className ?? "text-fg-muted")}>{children}</p>
);

interface TileBoundaryProps {
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  loadingLabel: string;
  children: ReactNode;
}

/** Loading and error of a tile, small enough to live inside it. */
function TileBoundary({ isLoading, error, onRetry, loadingLabel, children }: TileBoundaryProps) {
  if (isLoading) {
    return (
      <div role="status" aria-busy="true" aria-label={loadingLabel} className="flex flex-col gap-2 py-1">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-full" />
      </div>
    );
  }
  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-2">
        <p className="text-sm text-danger">{describeError(error)}</p>
        {/* Above the link that covers the tile */}
        <Button variant="secondary" className="relative z-10" onClick={onRetry}>
          Riprova
        </Button>
      </div>
    );
  }
  return <>{children}</>;
}

function DocumentsFacts({ indicators }: { indicators: readonly DocumentIndicator[] }) {
  const { missing, expiring } = summarizeDocuments(indicators);
  const toFix = missing.length + expiring.length;
  const nearest = nearestExpiry(indicators);
  return (
    <>
      <Figure>{toFix === 0 ? "In regola" : `${toFix} da sistemare`}</Figure>
      {missing.length > 0 ? <Line className="text-danger">{missingLabel(missing.length)}</Line> : null}
      {nearest ? (
        <p className="break-words text-sm text-fg-muted">
          {nearest.name}
          <span className={cn("block", EXPIRY_TEXT[expiryTone(nearest.daysRemaining)])}>{describeExpiry(nearest.daysRemaining)}</span>
        </p>
      ) : missing.length === 0 ? (
        <Line>Nessuna scadenza in arrivo</Line>
      ) : null}
    </>
  );
}

/** Documents of one person: how many need work, and the one that expires first. */
function DocumentsTile({ subject, named }: { subject: Subject; named: boolean }) {
  const member = useMember(subject.memberId);
  return (
    <Tile title="Documenti" name={named ? subject.name : null} href="/area-personale/documenti">
      <TileBoundary
        isLoading={member.isLoading}
        error={member.error}
        onRetry={() => void member.refetch()}
        loadingLabel="Caricamento dei documenti"
      >
        {member.data ? <DocumentsFacts indicators={member.data.documents} /> : null}
      </TileBoundary>
    </Tile>
  );
}

/** Fees of one person: how much is to pay, what is overdue, the next due date and what was reported as paid. */
function PaymentsTile({ subject, named }: { subject: Subject; named: boolean }) {
  const fees = useFeesToPay(subject.memberId);
  const summary = feeSummary(fees.data?.data ?? []);
  return (
    <Tile title="Pagamenti" name={named ? subject.name : null} href="/area-personale/pagamenti">
      <TileBoundary
        isLoading={fees.isLoading}
        error={fees.error}
        onRetry={() => void fees.refetch()}
        loadingLabel="Caricamento dei pagamenti"
      >
        <Figure>{summary.dueCount === 0 ? "Tutto pagato" : formatEuro(summary.dueCents)}</Figure>
        {summary.dueCount > 0 ? <Line>{pluralize(summary.dueCount, "quota da pagare", "quote da pagare")}</Line> : <Line>Nessuna quota in sospeso</Line>}
        {summary.overdueCount > 0 ? <Line className="text-danger">{pluralize(summary.overdueCount, "scaduta", "scadute")}</Line> : null}
        {summary.next ? <Line>Entro il {formatDayShort(summary.next.dueDate)}: {formatEuro(summary.next.amountCents)}</Line> : null}
        {summary.claimedCount > 0 ? <Line>{pluralize(summary.claimedCount, "segnalata come pagata", "segnalate come pagate")}</Line> : null}
      </TileBoundary>
    </Tile>
  );
}

/** Documents and payments of a person, side by side; the name above them only when the user looks after more than one. */
export function SubjectTiles({ subject, named }: { subject: Subject; named: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className={named ? "text-base font-semibold text-fg" : "sr-only"}>{named ? subject.name : "Documenti e pagamenti"}</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <DocumentsTile subject={subject} named={named} />
        <PaymentsTile subject={subject} named={named} />
      </div>
    </div>
  );
}
