"use client";

import { ChevronRight, UserPlus, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, DataBoundary, EmptyState, InfoRow, InfoRows, SectionHeading, SettingsSection } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { useMember } from "@/features/tesserati/api";
import { formatDateOnly, teamLabel } from "@/features/tesserati/document-format";
import { usePermission } from "@/hooks/use-permission";
import { AccountCard } from "@/features/account/account-card";
import { EmergencyContactsSection } from "@/features/account/emergency-contacts-section";
import { MyProfileSection } from "@/features/account/my-profile-form";
import { AddChildDialog } from "./add-child-dialog";
import { ContactForm } from "./contact-form";
import { HealthConsentSection } from "./health-consent-section";
import { OwnAccessSwitch } from "./own-access-switch";
import { useSubjectChoice } from "./subject-picker";
import { usePersonalSubjects, type Subject } from "./subjects";

const NOT_SET = "Non indicato";

function SubjectData({ subject }: { subject: Subject }) {
  const member = useMember(subject.memberId);
  const data = member.data;
  return (
      <SettingsSection
        label={`Dati di ${subject.name}`}
        title={subject.isSelf ? "I tuoi dati" : `Dati di ${subject.name}`}
        description="Telefono, email e indirizzo li aggiorni tu. Il resto lo gestisce la società: se c'è un errore, scrivi alla segreteria."
      >
        <DataBoundary
          isLoading={member.isLoading}
          error={member.error}
          onRetry={() => void member.refetch()}
          isEmpty={!data}
          loadingLabel="Caricamento dei dati"
          skeletonRows={3}
          empty={<EmptyState className="shadow-none" icon={UserRound} title="Dati non disponibili" description="Riprova tra qualche istante." />}
        >
          {data ? (
            <>
              <InfoRows className="-mx-4 -mt-3 border-b border-line sm:-mx-5 sm:px-1">
                <InfoRow label="Nome">{`${data.firstName} ${data.lastName}`}</InfoRow>
                <InfoRow label="Data di nascita">{data.birthDate ? formatDateOnly(data.birthDate) : NOT_SET}</InfoRow>
                <InfoRow label="Codice fiscale">{data.fiscalCode ?? NOT_SET}</InfoRow>
                <InfoRow label="Ruolo in campo">{data.fieldRole ?? NOT_SET}</InfoRow>
                <InfoRow label="Squadre">{data.teams.length > 0 ? data.teams.map(teamLabel).join(", ") : NOT_SET}</InfoRow>
              </InfoRows>
              <ContactForm key={data.updatedAt} member={data} />
            </>
          ) : null}
        </DataBoundary>
      </SettingsSection>
  );
}

function Children({ subjects }: { subjects: readonly Subject[] }) {
  const [adding, setAdding] = useState(false);
  const children = subjects.filter((subject) => !subject.isSelf);
  return (
    <SettingsSection
      title="I tuoi figli"
      action={
        <Button variant="secondary" size="sm" leftIcon={<UserPlus />} onClick={() => setAdding(true)}>
          Aggiungi un figlio
        </Button>
      }
    >
      {children.length === 0 ? (
        <p className="text-sm text-fg-muted">Non hai ancora aggiunto nessun figlio.</p>
      ) : (
        <ul aria-label="Figli" className="flex flex-col gap-3 text-base font-medium text-fg">
          {children.map((child) => (
            <li key={child.memberId}>
              {child.name}
              <OwnAccessSwitch memberId={child.memberId} childName={child.name} />
            </li>
          ))}
        </ul>
      )}
      <AddChildDialog open={adding} onOpenChange={setAdding} />
    </SettingsSection>
  );
}

/** Profile: the data of the people the user looks after, the account with its password, and the children. */
export function PersonalProfile() {
  const { me } = useAuth();
  const subjects = usePersonalSubjects();
  const { subject, picker } = useSubjectChoice(subjects);
  const canAddChildren = usePermission("children:create");
  const canEditEmergencyContacts = usePermission("emergencyContacts:updateOwn");
  if (!me) return null;

  return (
    <div className="flex flex-col gap-10">
      <SectionHeading
        as="h1"
        title="Profilo"
        description="I tuoi recapiti, il tuo accesso e i tuoi dati."
      />
      {picker}
      {subject ? <SubjectData key={subject.memberId} subject={subject} /> : null}
      {subject && canEditEmergencyContacts ? (
        <EmergencyContactsSection key={`contacts-${subject.memberId}`} memberId={subject.memberId} ownerName={subject.isSelf ? "" : subject.name} />
      ) : null}
      {subject ? (
        <HealthConsentSection key={`health-${subject.memberId}`} memberId={subject.memberId} ownerName={subject.isSelf ? "" : subject.name} />
      ) : null}
      {me.member === null ? <MyProfileSection /> : null}
      {canAddChildren ? <Children subjects={subjects} /> : null}

      <AccountCard />

      <SettingsSection title="Avvisi" description="Nell'app, per email o in entrambi i modi.">
        <Link
          href="/area-personale/notifiche"
          className="-my-2 inline-flex min-h-11 items-center gap-1 self-start rounded-sm text-sm font-semibold text-primary-fg underline-offset-4 hover:underline"
        >
          Preferenze di notifica
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </SettingsSection>
    </div>
  );
}
