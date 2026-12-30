import { ApiError, describeError } from "@/lib/api";

const FIELD_LABELS: Record<string, string> = {
  firstName: "Nome",
  lastName: "Cognome",
  birthDate: "Data di nascita",
  birthPlace: "Luogo di nascita",
  gender: "Sesso",
  fiscalCode: "Codice fiscale",
  email: "Email",
  phone: "Telefono",
  address: "Indirizzo",
  city: "Città",
  postalCode: "CAP",
  fieldRole: "Ruolo in campo",
  kitSize: "Taglia divisa",
  status: "Stato",
  joinedAt: "Iscritto dal",
  notes: "Note",
  teams: "Squadre",
  certificateExpiry: "Scadenza visita medica",
};

export function importFieldLabel(field: string | null): string {
  return field ? (FIELD_LABELS[field] ?? field) : "Riga";
}

/** The API says in Italian why it refuses a file: that beats the generic message of its status. */
export function describeImportError(error: unknown): string {
  if (isUnreadableFile(error) || (error instanceof ApiError && error.code === "too_many_rows")) {
    return error.problem?.detail ?? describeError(error);
  }
  return describeError(error);
}

export function isUnreadableFile(error: unknown): error is ApiError {
  return error instanceof ApiError && error.code === "invalid_csv";
}
