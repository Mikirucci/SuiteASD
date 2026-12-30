"use client";

import { FileCheck2 } from "lucide-react";
import { DataList, EmptyState, LoadMore } from "@/components/ui";
import { usePermission } from "@/hooks/use-permission";
import { formatDateTime } from "@/lib/format";
import { useAcceptanceRegister, useLegalPages, type Acceptance, type AcceptanceKind } from "./api";

const KIND_LABELS: Record<AcceptanceKind, string> = {
  CONTRACT_ACCEPTED: "Testo accettato",
  READ_ACKNOWLEDGED: "Presa visione",
  GUARDIAN_DECLARATION: "Dichiarazione del genitore",
  OWN_ACCESS_PERMISSION: "Permesso di accesso al figlio",
};

function detailsOf(entry: Acceptance, titles: ReadonlyMap<string, string>): string {
  const parts = [KIND_LABELS[entry.kind]];
  if (entry.documentSlug) parts.push(`${titles.get(entry.documentSlug) ?? entry.documentSlug}${entry.documentVersion ? `, versione ${entry.documentVersion}` : ""}`);
  if (entry.specificClauses) parts.push("clausole specifiche approvate");
  return parts.join(" · ");
}

/** Who accepted or read which text and when: the proof the administrator can show. */
export function AcceptanceRegister() {
  const allowed = usePermission("legal:registerRead");
  const list = useAcceptanceRegister(allowed);
  const pages = useLegalPages();
  if (!allowed) return null;
  const titles = new Map<string, string>((pages.data ?? []).map((page) => [page.slug, page.title]));
  return (
    <section aria-labelledby="acceptances-title" className="flex flex-col gap-4">
      <div>
        <h2 id="acceptances-title" className="text-lg font-semibold tracking-title text-fg">
          Registro delle accettazioni
        </h2>
        <p className="text-sm text-fg-muted">Chi ha accettato o letto i testi legali, quale versione e quando.</p>
      </div>
      <DataList
        label="Accettazioni"
        items={list.items}
        getKey={(entry) => entry.id}
        isLoading={list.isLoading}
        error={list.error}
        onRetry={list.refetch}
        loadingLabel="Caricamento del registro"
        skeletonRows={3}
        empty={<EmptyState icon={FileCheck2} title="Registro vuoto" description="Le conferme compaiono qui appena qualcuno le dà." />}
        renderItem={(entry) => (
          <div className="flex flex-col gap-1 px-4 py-3 sm:px-5">
            <p className="text-sm font-semibold text-fg">{entry.userName ?? "Persona rimossa"}</p>
            <p className="text-sm text-fg-muted">{detailsOf(entry, titles)}</p>
            <p className="text-xs text-fg-muted">
              {formatDateTime(entry.acceptedAt)}
              {entry.ipAddress ? ` · IP ${entry.ipAddress}` : ""}
              {entry.revokedAt ? ` · revocato il ${formatDateTime(entry.revokedAt)}` : ""}
            </p>
          </div>
        )}
      />
      <LoadMore list={list} noun="Conferme" moreLabel="Carica altre conferme" />
    </section>
  );
}
