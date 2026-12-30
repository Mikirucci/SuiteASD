"use client";

import { Pencil, Trash2, UserX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataBoundary } from "@/components/ui/data-boundary";
import { EmptyState } from "@/components/ui/empty-state";
import { InfoGroup, InfoRow, InfoRows } from "@/components/ui/info-list";
import { BackLink } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useHealthConsent } from "@/features/personale/api";
import { describeError } from "@/lib/api";
import { useDeleteMember, useMember, useTeams } from "./api";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDateOnly, fullNameOf, guardianRelationLabel, teamLabel } from "./document-format";
import { DocumentSummary } from "./document-summary";
import { MemberDocuments } from "./member-documents";
import { MemberFormDialog } from "./member-form-dialog";
import type { MemberDetail } from "./types";
import { usePermission } from "@/hooks/use-permission";

const GENDER_LABEL = { FEMALE: "Femmina", MALE: "Maschio" } as const;

/** Whether the health data consent was given in the app: the society may also hold it on paper. */
function HealthConsentRow({ memberId }: { memberId: string }) {
  const { data } = useHealthConsent(memberId, true);
  if (!data) return null;
  return <InfoRow label="Consenso dati sanitari">{data.givenAt ? `Dato nell'app il ${formatDateOnly(data.givenAt.slice(0, 10))}` : "Non dato nell'app"}</InfoRow>;
}

function ProfileSections({ member, canWrite }: { member: MemberDetail; canWrite: boolean }) {
  const birth = [member.birthDate ? formatDateOnly(member.birthDate) : null, member.birthPlace]
    .filter(Boolean)
    .join(" · ");
  const address = [member.address, [member.postalCode, member.city].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  return (
    <div className="flex flex-col gap-6">
      <InfoGroup title="Anagrafica">
        <InfoRows>
          <InfoRow label="Nato">{birth || null}</InfoRow>
          <InfoRow label="Sesso">{member.gender ? GENDER_LABEL[member.gender] : null}</InfoRow>
          <InfoRow label="Codice fiscale">{member.fiscalCode}</InfoRow>
          <InfoRow label="Iscritto dal">{member.joinedAt ? formatDateOnly(member.joinedAt) : null}</InfoRow>
          <InfoRow label="Indirizzo">{address || null}</InfoRow>
          <InfoRow label="Stato">{member.status === "ACTIVE" ? "Attivo" : "Non attivo"}</InfoRow>
          {canWrite ? <HealthConsentRow memberId={member.id} /> : null}
        </InfoRows>
      </InfoGroup>
      <InfoGroup title="Contatti">
        <InfoRows>
          <InfoRow label="Email">
            {member.email ? (
              <a href={`mailto:${member.email}`} className="font-medium text-primary-fg underline-offset-4 hover:underline">
                {member.email}
              </a>
            ) : null}
          </InfoRow>
          <InfoRow label="Telefono">
            {member.phone ? (
              <a href={`tel:${member.phone}`} className="font-medium text-primary-fg underline-offset-4 hover:underline">
                {member.phone}
              </a>
            ) : null}
          </InfoRow>
        </InfoRows>
      </InfoGroup>
      <InfoGroup title="Squadre e ruolo">
        {member.teams.length > 0 ? (
          <ul aria-label="Squadre" className="flex flex-wrap gap-2 border-b border-line px-4 py-3">
            {member.teams.map((team) => (
              <li key={team.id}>
                <Badge>{teamLabel(team)}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-b border-line px-4 py-3 text-sm text-fg-muted">Non è ancora in nessuna squadra.</p>
        )}
        <InfoRows>
          <InfoRow label="Ruolo in campo">{member.fieldRole}</InfoRow>
          <InfoRow label="Taglia divisa">{member.kitSize}</InfoRow>
        </InfoRows>
      </InfoGroup>
      <InfoGroup title="Genitori collegati">
        {member.guardians.length > 0 ? (
          <ul className="divide-y divide-line">
            {member.guardians.map((guardian) => (
              <li key={guardian.linkId} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={`${guardian.firstName} ${guardian.lastName}`} size="sm" decorative />
                <span className="text-sm font-medium text-fg">
                  {guardian.firstName} {guardian.lastName}
                </span>
                <span className="text-sm text-fg-muted">{guardianRelationLabel(guardian.relation)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-3 text-sm text-fg-muted">Nessun genitore collegato.</p>
        )}
      </InfoGroup>
      {member.notes ? (
        <InfoGroup title="Note interne">
          <p className="whitespace-pre-line px-4 py-3 text-sm text-fg">{member.notes}</p>
        </InfoGroup>
      ) : null}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Caricamento della scheda" className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Skeleton className="size-16 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-2/3" />
        </div>
      </div>
      <Skeleton className="h-72 rounded-lg" />
    </div>
  );
}

/** Member profile: personal data, contacts, guardians, teams and documents. */
export function MemberDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const canWrite = usePermission("members:write");
  const query = useMember(id);
  const teams = useTeams();
  const remove = useDeleteMember();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const member = query.data;

  function confirmDelete() {
    if (!member) return;
    remove.mutate(member.id, {
      onSuccess: () => {
        toast({ title: "Tesserato eliminato", description: fullNameOf(member), tone: "success" });
        router.push("/tesserati");
      },
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/tesserati">Tutti i tesserati</BackLink>

      <DataBoundary
        isLoading={query.isPending}
        error={query.error}
        onRetry={() => void query.refetch()}
        isEmpty={!member}
        skeleton={<DetailSkeleton />}
        empty={
          <EmptyState
            as="h1"
            icon={UserX}
            title="Tesserato non trovato"
            description="Potrebbe essere stato eliminato."
          />
        }
      >
        {member ? (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <Avatar name={fullNameOf(member)} size="xl" decorative />
                <div className="flex min-w-0 flex-col gap-2">
                  <SectionHeading as="h1" title={fullNameOf(member)} />
                  <div className="flex flex-wrap gap-2">
                    <DocumentSummary indicators={member.documents} />
                  </div>
                </div>
              </div>
              {canWrite ? (
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" leftIcon={<Pencil />} onClick={() => setEditOpen(true)}>
                    Modifica
                  </Button>
                  <Button variant="secondary" leftIcon={<Trash2 />} onClick={() => setDeleteOpen(true)}>
                    Elimina
                  </Button>
                </div>
              ) : null}
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-2">
              <ProfileSections member={member} canWrite={canWrite} />
              <Card padding="md">
                <MemberDocuments memberId={member.id} indicators={member.documents} canWrite={canWrite} />
              </Card>
            </div>

            {canWrite ? (
              <>
                <MemberFormDialog
                  open={editOpen}
                  onOpenChange={setEditOpen}
                  teams={teams.data?.data ?? []}
                  member={member}
                />
                <ConfirmDialog
                  open={deleteOpen}
                  onOpenChange={(open) => {
                    setDeleteOpen(open);
                    if (!open) remove.reset();
                  }}
                  title={`Eliminare ${fullNameOf(member)}?`}
                  description="Vengono cancellati anche i documenti e i file allegati. L'operazione non si può annullare."
                  confirmLabel="Elimina tesserato"
                  onConfirm={confirmDelete}
                  loading={remove.isPending}
                  error={remove.error ? describeError(remove.error) : null}
                />
              </>
            ) : null}
          </>
        ) : null}
      </DataBoundary>
    </div>
  );
}
