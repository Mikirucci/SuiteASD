"use client";

import { Archive, BadgePercent, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, ConfirmDialog, DataBoundary, EmptyState, DropdownMenuItem, PageHeader, RowMenu, useToast, type BadgeVariant } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { useAllTeams } from "@/features/squadre/api";
import { usePermission } from "@/hooks/use-permission";
import { describeError } from "@/lib/api";
import { formatDay } from "@/lib/format";
import { useArchivePromotion, useDeletePromotion, usePromotionRecipients, usePromotions, usePublishPromotion, useSocietyLogoUrl } from "./api";
import { PromotionCard } from "./promotion-card";
import { PromotionFormDialog } from "./promotion-form-dialog";
import { describeAudience } from "./promotion-schema";
import { SocietyLogoPanel } from "./society-logo-panel";
import type { Promotion, PromotionStatus } from "./types";

const STATUS_LABELS: Record<PromotionStatus, string> = { DRAFT: "Bozza", PUBLISHED: "Pubblicata", ARCHIVED: "Archiviata" };
const STATUS_VARIANTS: Record<PromotionStatus, BadgeVariant> = { DRAFT: "warning", PUBLISHED: "success", ARCHIVED: "neutral" };
/** Published first, then the drafts being prepared, then the ones no longer offered. */
const STATUS_ORDER: Record<PromotionStatus, number> = { PUBLISHED: 0, DRAFT: 1, ARCHIVED: 2 };

type Pending = { action: "publish" | "archive" | "delete"; promotion: Promotion };

const CONFIRMATIONS: Record<Pending["action"], { title: string; confirmLabel: string; tone: "danger" | "primary"; describe: (promotion: Promotion) => string }> = {
  publish: {
    title: "Pubblicare la convenzione?",
    confirmLabel: "Pubblica",
    tone: "primary",
    describe: (promotion) => `«${promotion.title}» diventa visibile a chi la riceve, che ne viene avvisato con una notifica e un'email.`,
  },
  archive: {
    title: "Archiviare la convenzione?",
    confirmLabel: "Archivia",
    tone: "danger",
    describe: (promotion) => `«${promotion.title}» non è più offerta: sparisce dalle card di chi la riceve e resta qui come registrazione.`,
  },
  delete: {
    title: "Eliminare la bozza?",
    confirmLabel: "Elimina",
    tone: "danger",
    describe: (promotion) => `«${promotion.title}» viene cancellata. Non si può annullare.`,
  },
};

/** The line of the publish confirmation that says how many people receive the card. */
function recipientsLine(recipients: { accounts: number } | undefined, isLoading: boolean): string {
  if (isLoading) return "Sto contando chi la riceve…";
  if (!recipients) return "";
  if (recipients.accounts === 0) return "Per ora nessuno dei destinatari ha un account: la vedranno quando entreranno nell'app.";
  return recipients.accounts === 1 ? "La riceverà 1 persona." : `La riceveranno ${recipients.accounts} persone.`;
}

function PromotionItem({
  promotion,
  audience,
  logoUrl,
  canWrite,
  onEdit,
  onAsk,
}: {
  promotion: Promotion;
  audience: string;
  logoUrl: string | null;
  canWrite: boolean;
  onEdit: (promotion: Promotion) => void;
  onAsk: (pending: Pending) => void;
}) {
  const auth = useAuth();
  return (
    <li className="flex min-w-0 flex-col gap-4">
      <PromotionCard
        card={{
          title: promotion.title,
          partnerName: promotion.partnerName,
          partnerLabel: promotion.partnerLabel,
          city: promotion.city,
          badge: promotion.badge,
          template: promotion.template,
          validTo: promotion.validTo,
          societyName: auth.me?.society?.name ?? "",
          holderName: "Nome Cognome",
          representedBy: null,
        }}
        logoUrl={logoUrl}
      />
      <div className="flex min-w-0 items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="break-words text-base font-semibold tracking-title text-fg">{promotion.title}</h2>
          <p className="text-sm text-fg-muted">
          {promotion.partnerName} · dal {formatDay(promotion.validFrom)} al {formatDay(promotion.validTo)}
        </p>
          <p className="text-sm text-fg-muted">Per: {audience}</p>
          <Badge className="mt-1 self-start" variant={STATUS_VARIANTS[promotion.status]}>
            {STATUS_LABELS[promotion.status]}
          </Badge>
        </div>
        {canWrite ? (
          <div className="flex shrink-0 items-center gap-2">
            {promotion.status === "DRAFT" ? (
              <Button size="sm" onClick={() => onAsk({ action: "publish", promotion })}>
                Pubblica
              </Button>
            ) : null}
            <RowMenu name={promotion.title}>
              {promotion.status !== "ARCHIVED" ? (
                <DropdownMenuItem icon={<Pencil />} onSelect={() => onEdit(promotion)}>
                  Modifica
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem icon={<Send />} onSelect={() => onAsk({ action: "publish", promotion })}>
                  Pubblica di nuovo
                </DropdownMenuItem>
              )}
              {promotion.status === "PUBLISHED" ? (
                <DropdownMenuItem icon={<Archive />} onSelect={() => onAsk({ action: "archive", promotion })}>
                  Archivia
                </DropdownMenuItem>
              ) : null}
              {promotion.status === "DRAFT" ? (
                <DropdownMenuItem icon={<Trash2 />} tone="danger" onSelect={() => onAsk({ action: "delete", promotion })}>
                  Elimina
                </DropdownMenuItem>
              ) : null}
            </RowMenu>
          </div>
        ) : null}
      </div>
    </li>
  );
}

/** The agreements of the society with their cards: prepare, publish, archive. Only the administration sees this page. */
export function PromotionsPage() {
  const canWrite = usePermission("promotions:write");
  const { toast } = useToast();
  const list = usePromotions();
  const teams = useAllTeams();
  const publish = usePublishPromotion();
  const archive = useArchivePromotion();
  const remove = useDeletePromotion();
  const [formOpen, setFormOpen] = useState(false);
  // Kept after the dialog closes so that its closing animation does not flash the "new" form
  const [editing, setEditing] = useState<Promotion | undefined>(undefined);
  const [pending, setPending] = useState<Pending | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const logoUrl = useSocietyLogoUrl(true);

  const teamNames = useMemo(() => new Map((teams.data ?? []).map((team) => [team.id, team.name])), [teams.data]);
  const promotions = useMemo(
    () => [...(list.data ?? [])].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.title.localeCompare(b.title, "it")),
    [list.data],
  );

  function openForm(promotion?: Promotion) {
    setEditing(promotion);
    setFormOpen(true);
  }

  function ask(next: Pending) {
    setActionError(null);
    setPending(next);
  }

  async function confirm() {
    if (!pending) return;
    const { action, promotion } = pending;
    try {
      if (action === "publish") await publish.mutateAsync(promotion.id);
      if (action === "archive") await archive.mutateAsync(promotion.id);
      if (action === "delete") await remove.mutateAsync(promotion.id);
      toast({
        title: action === "publish" ? "Convenzione pubblicata" : action === "archive" ? "Convenzione archiviata" : "Bozza eliminata",
        description: promotion.title,
        tone: "success",
      });
      setPending(null);
    } catch (error) {
      setActionError(describeError(error));
    }
  }

  const newButton = canWrite ? (
    <Button leftIcon={<Plus />} onClick={() => openForm()}>
      Nuova convenzione
    </Button>
  ) : undefined;
  const copy = pending ? CONFIRMATIONS[pending.action] : null;
  const recipients = usePromotionRecipients(pending?.action === "publish" ? pending.promotion.id : null);
  const publishLine = pending?.action === "publish" ? recipientsLine(recipients.data, recipients.isLoading) : "";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Convenzioni"
        description="Prepara la card di un accordo e pubblicala a chi può usarla."
        actions={promotions.length > 0 ? newButton : undefined}
      />
      <DataBoundary
        isLoading={list.isPending}
        error={list.error}
        onRetry={() => void list.refetch()}
        isEmpty={promotions.length === 0}
        empty={
          <EmptyState
            icon={BadgePercent}
            title="Nessuna convenzione ancora"
            description={
              canWrite
                ? "Crea la prima: un accordo con un centro di fisioterapia, un negozio, un'officina. La card ha il logo della società e le condizioni."
                : "La segreteria non ha ancora creato convenzioni."
            }
            action={newButton}
          />
        }
        loadingLabel="Caricamento delle convenzioni"
        skeletonRows={3}
      >
        <ul aria-label="Convenzioni" className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 2xl:grid-cols-3">
          {promotions.map((promotion) => (
            <PromotionItem
              key={promotion.id}
              promotion={promotion}
              audience={describeAudience(promotion, teamNames)}
              logoUrl={logoUrl}
              canWrite={canWrite}
              onEdit={openForm}
              onAsk={ask}
            />
          ))}
        </ul>
      </DataBoundary>
      {canWrite ? <SocietyLogoPanel logoUrl={logoUrl} /> : null}

      <PromotionFormDialog open={formOpen} onOpenChange={setFormOpen} promotion={editing} />
      {pending && copy ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setPending(null)}
          title={copy.title}
          description={[copy.describe(pending.promotion), publishLine].filter(Boolean).join(" ")}
          confirmLabel={copy.confirmLabel}
          tone={copy.tone}
          loading={publish.isPending || archive.isPending || remove.isPending}
          error={actionError}
          onConfirm={() => void confirm()}
        />
      ) : null}
    </div>
  );
}
