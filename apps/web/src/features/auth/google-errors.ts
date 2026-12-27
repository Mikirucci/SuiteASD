import { ApiError } from "@/lib/api";

/** What the API says when it refuses a Google account, by error code. */
const CODE_MESSAGES: Record<string, string> = {
  invalid_google_token: "La conferma di Google non è valida o è scaduta. Riprova.",
  google_email_not_authoritative: "Con questo indirizzo non puoi usare Google: usa email e password.",
  google_account_not_found:
    "Nessun account SuiteASD usa l'indirizzo del tuo account Google. Accedi con email e password, oppure chiedi un invito alla tua società.",
  google_sign_in_unavailable: "L'accesso con Google non è attivo.",
  google_email_mismatch: "L'indirizzo del tuo account Google è diverso da quello di questa richiesta: usa l'altro account oppure una password.",
};

export function googleErrorMessage(error: unknown): string | undefined {
  return error instanceof ApiError && error.code ? CODE_MESSAGES[error.code] : undefined;
}
