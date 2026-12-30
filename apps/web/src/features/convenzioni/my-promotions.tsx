"use client";

import { BadgePercent, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Badge, DataBoundary, Dialog, DialogContent, DialogClose, Button, EmptyState, SectionHeading } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { useMyCards, useSocietyLogoUrl } from "./api";
import { PromotionCard } from "./promotion-card";
import type { PromotionCard as Card } from "./types";

function cardKey(card: Card): string {
  return `${card.promotionId}:${card.holderMemberId ?? "staff"}`;
}

/** What the partner offers, in words: opens from the card. */
function CardDetailDialog({ card, logoUrl, onClose }: { card: Card | null; logoUrl: string | null; onClose: () => void }) {
  if (!card) return null;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        scrollable
        title={card.title}
        description={`${card.partnerName}${card.city ? ` · ${card.city}` : ""}`}
        footer={
          <DialogClose asChild>
            <Button variant="secondary">Chiudi</Button>
          </DialogClose>
        }
      >
        <div className="flex flex-col gap-4">
          <PromotionCard card={card} logoUrl={logoUrl} />
          <p className="text-sm text-fg">{card.terms ?? "Mostra la card al partner per ottenere l'agevolazione."}</p>
          <p className="text-sm text-fg-muted">
            Valida dal {formatDay(card.validFrom)} al {formatDay(card.validTo)}.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * The cards of the signed-in person: one for each agreement meant for them, and one for each child when they are a
 * guardian. The card is shown to the partner as it is: nothing has to be done in the app.
 */
export function MyPromotions() {
  const cards = useMyCards();
  const [open, setOpen] = useState<Card | null>(null);
  const items = cards.data?.data ?? [];
  const logoUrl = useSocietyLogoUrl(items.some((card) => card.hasSocietyLogo), true);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading
        as="h1"
        title="Convenzioni"
        description="Mostra la card al partner per ottenere l'agevolazione."
      />
      <DataBoundary
        isLoading={cards.isPending}
        error={cards.error}
        onRetry={() => void cards.refetch()}
        isEmpty={items.length === 0}
        empty={
          <EmptyState
            icon={BadgePercent}
            title="Nessuna convenzione per ora"
            description="Quando la società stringe un accordo con un partner e lo rivolge a te, la card compare qui e ti arriva un avviso."
          />
        }
        loadingLabel="Caricamento delle convenzioni"
        skeletonRows={2}
      >
        <ul aria-label="Convenzioni" className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {items.map((card) => (
            <li key={cardKey(card)} className="relative flex flex-col gap-1">
              <PromotionCard card={card} logoUrl={card.hasSocietyLogo ? logoUrl : null} />
              <div className="flex min-h-11 flex-wrap items-center justify-between gap-3 px-1">
                {/* The whole card opens the details: the hit area of the button covers it */}
                <button
                  type="button"
                  onClick={() => setOpen(card)}
                  aria-label={`Mostra i dettagli di ${card.title} per ${card.holderName}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-sm text-sm font-semibold text-primary-fg after:absolute after:inset-0 after:rounded-xl after:content-['']"
                >
                  Mostra i dettagli
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
                {card.state === "UPCOMING" ? <Badge variant="warning">Valida dal {formatDay(card.validFrom)}</Badge> : null}
              </div>
            </li>
          ))}
        </ul>
      </DataBoundary>
      <CardDetailDialog card={open} logoUrl={open?.hasSocietyLogo ? logoUrl : null} onClose={() => setOpen(null)} />
    </div>
  );
}
