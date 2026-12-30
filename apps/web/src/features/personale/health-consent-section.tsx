"use client";

import { SettingsSection, Switch } from "@/components/ui";
import { isOutdated, OUTDATED_MESSAGE, useLegalPages, useReloadLegalPages, versionOf } from "@/features/legal/api";
import { LegalLink } from "@/features/legal/legal-link";
import { usePermission } from "@/hooks/use-permission";
import { describeError } from "@/lib/api";
import { useHealthConsent, useSetHealthConsent } from "./api";

/** Gives or withdraws the consent to the health data of one person's medical certificate. Nothing to show to who cannot decide. */
export function HealthConsentSection({ memberId, ownerName }: { memberId: string; ownerName: string }) {
  const allowed = usePermission("healthConsent:give");
  const consent = useHealthConsent(memberId, allowed);
  const change = useSetHealthConsent(memberId);
  const legalPages = useLegalPages();
  const reloadLegalPages = useReloadLegalPages();
  const privacyVersion = versionOf(legalPages.data, "privacy");
  if (!allowed || !consent.data?.canDecide) return null;

  const label = ownerName ? `Consenso per il certificato medico di ${ownerName}` : "Consenso per il mio certificato medico";
  const toggle = (given: boolean) => {
    if (!given) {
      change.mutate({ given });
      return;
    }
    if (privacyVersion) {
      change.mutate({ given, privacyVersion }, { onError: (error) => (isOutdated(error) ? void reloadLegalPages() : undefined) });
    }
  };

  return (
    <SettingsSection
      title="Dati sulla salute"
      description={
        <>
          Facoltativo: permette alla società di registrare nella piattaforma il certificato medico, come spiegato nell&apos;
          <LegalLink slug="privacy">informativa privacy</LegalLink>. La revoca non cancella i file già caricati: per quello scrivi alla società.
        </>
      }
    >
      <Switch
        label={label}
        checked={change.isPending ? change.variables.given : consent.data.given}
        disabled={change.isPending || (!consent.data.given && !privacyVersion)}
        onChange={(event) => toggle(event.target.checked)}
        error={change.error ? (isOutdated(change.error) ? OUTDATED_MESSAGE : describeError(change.error)) : undefined}
      />
    </SettingsSection>
  );
}
