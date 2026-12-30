import { LegalLink } from "./legal-link";
import type { LegalContext } from "./api";

/** What a guardian reads before entering the data of a minor. The wording is the approved one (text A of the GDPR screen texts). */
export function GuardianNotice() {
  return (
    <div className="flex flex-col gap-2 text-sm text-fg-muted">
      <p>
        Stai inserendo i dati di un minorenne. <strong className="font-semibold text-fg">Tutti i minori, fino a 18 anni, li iscrive e li gestisce un genitore o tutore.</strong>
      </p>
      <p>
        I dati del minore, compreso il certificato medico (un dato sulla salute), servono per l&apos;iscrizione e l&apos;attività sportiva, come spiegato
        nell&apos;informativa. Dai 14 anni il ragazzo o la ragazza può avere un proprio accesso solo se lo permetti tu; puoi toglierlo quando vuoi.
      </p>
    </div>
  );
}

/** The declaration the server records on behalf of the minor. */
export function guardianDeclarationLabel(childName: string): string {
  return `Dichiaro di esercitare la responsabilità genitoriale (o la tutela) su ${childName || "questo minore"} e, per le scelte che lo richiedono, di agire d'accordo con l'altro genitore.`;
}

/** The optional explicit consent to the health data of the medical certificate; `childName` is null for one's own. */
export function healthConsentLabel(childName: string | null): string {
  const whose = childName === null ? "del mio certificato medico" : `del certificato medico di ${childName || "questo minore"}`;
  return `Acconsento al trattamento dei dati sulla salute ${whose}, come spiegato nell'informativa.`;
}

export const HEALTH_CONSENT_HINT = "Facoltativo: puoi darlo o revocarlo anche dopo, dal Profilo.";

export function PrivacyReadLabel({ version, context }: { version: string | null; context?: LegalContext }) {
  return (
    <>
      Ho letto l&apos;
      <LegalLink slug="privacy" context={context}>
        informativa privacy
      </LegalLink>
      {version ? ` (versione ${version})` : ""}.
    </>
  );
}

export const DECLARATION_REQUIRED_MESSAGE = "Per iscrivere un minore serve la tua dichiarazione";
export const PRIVACY_REQUIRED_MESSAGE = "Conferma di aver letto l'informativa privacy";
