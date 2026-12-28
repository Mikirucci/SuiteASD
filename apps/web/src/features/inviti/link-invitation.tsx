"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, Checkbox } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { isOutdated, OUTDATED_MESSAGE, TEXTS_UNAVAILABLE_MESSAGE, useLegalPages, useReloadLegalPages, versionOf } from "@/features/legal/api";
import { PRIVACY_REQUIRED_MESSAGE, PrivacyReadLabel } from "@/features/legal/guardian-consent";
import { ROLE_LABELS } from "@/features/shell/role-labels";
import { ApiError, describeError, type PersonalAccountKind, type Role } from "@/lib/api";
import { linkWithInvitation, type InvitationInfo } from "./api";

const LINK_MESSAGES: Record<string, string> = {
  invalid_invitation: "Questo invito non è più valido. Chiedi a chi ti ha invitato di mandartene uno nuovo.",
  invitation_email_mismatch: "Questo invito è per un'altra email. Chiedi a chi ti ha invitato di crearne uno per l'email del tuo account.",
  already_linked: "Il tuo account è già collegato a una società: esci e accedi di nuovo.",
};

/** The roles of an invitation that are what the person said they were: who works in the office can be invited as administrator. */
const MATCHING_ROLES: Record<PersonalAccountKind, readonly Role[]> = {
  ATLETA: ["ATLETA"],
  GENITORE: ["GENITORE"],
  SEGRETERIA: ["SEGRETERIA", "ADMIN"],
  ALLENATORE: ["ALLENATORE"],
  STAFF: ["STAFF"],
};

export interface LinkInvitationProps {
  token: string;
  info: InvitationInfo;
  signedUpAs: PersonalAccountKind;
  onBack: () => void;
}

/** Who invites and as what, then the confirmation: the role is the one of the invitation, never the one typed at sign-up. */
export function LinkInvitation({ token, info, signedUpAs, onBack }: LinkInvitationProps) {
  const { adoptSession } = useAuth();
  const [read, setRead] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const legalPages = useLegalPages();
  const reloadLegalPages = useReloadLegalPages();
  const privacyVersion = versionOf(legalPages.data, "privacy");
  const role = ROLE_LABELS[info.role].toLowerCase();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!read) {
      setReadError(PRIVACY_REQUIRED_MESSAGE);
      return;
    }
    if (!privacyVersion) {
      setFormError(TEXTS_UNAVAILABLE_MESSAGE);
      void legalPages.refetch();
      return;
    }
    setSending(true);
    try {
      // The dashboard unlocks as soon as the new session is in place
      await adoptSession(await linkWithInvitation({ token, privacyVersion }));
    } catch (error) {
      if (isOutdated(error)) {
        setRead(false);
        setFormError(OUTDATED_MESSAGE);
        void reloadLegalPages();
      } else {
        setFormError((error instanceof ApiError && error.code && LINK_MESSAGES[error.code]) || describeError(error));
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Collega l'account alla società" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold text-fg">{info.society.name}</h3>
        <p className="text-sm text-fg-muted">
          Invito come {role}
          {info.maskedEmail ? `, per ${info.maskedEmail}` : ""}.
        </p>
      </div>
      {MATCHING_ROLES[signedUpAs].includes(info.role) ? null : (
        <Alert tone="info">
          Ti sei registrato come {ROLE_LABELS[signedUpAs].toLowerCase()}, ma l&apos;invito è come {role}: avrai l&apos;accesso di {role}.
        </Alert>
      )}
      {formError ? <Alert tone="danger">{formError}</Alert> : null}
      <Checkbox
        label={<PrivacyReadLabel version={privacyVersion} context={{ invitation: token }} />}
        checked={read}
        error={readError ?? undefined}
        onChange={(event) => {
          setRead(event.target.checked);
          setReadError(null);
        }}
      />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" size="lg" onClick={onBack}>
          Cambia codice
        </Button>
        <Button type="submit" size="lg" loading={sending}>
          Sblocca la mia area
        </Button>
      </div>
    </form>
  );
}
