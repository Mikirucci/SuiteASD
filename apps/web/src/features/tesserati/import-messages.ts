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
