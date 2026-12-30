/** Words and rules shared by the two ways into a society: the enrolment page and the link of a signed-in account. */

/** Every minor is enrolled by a parent or a guardian (GDPR decision D3). */
export const MIN_SELF_ENROLMENT_AGE = 18;

export const RELATIONS = [
  { value: "MADRE", label: "Madre" },
  { value: "PADRE", label: "Padre" },
  { value: "TUTORE", label: "Tutore" },
  { value: "ALTRO", label: "Altro familiare" },
] as const;

export const GENDERS = [
  { value: "FEMALE", label: "Femmina" },
  { value: "MALE", label: "Maschio" },
] as const;

/** Whole years between a birth day ("YYYY-MM-DD") and today. */
export function ageOn(birthDate: string, today: Date): number {
  const [year = 0, month = 1, day = 1] = birthDate.split("-").map(Number);
  const age = today.getFullYear() - year;
  const birthdayPassed = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  return birthdayPassed ? age : age - 1;
}

export const GONE_MESSAGES: Record<string, string> = {
  join_link_revoked: "Questo link non è più valido: la società lo ha disattivato.",
  join_link_expired: "Questo link è scaduto.",
  join_link_exhausted: "Questo link ha raggiunto il numero di iscrizioni consentite.",
};

export const SERVER_MESSAGES: Record<string, string> = {
  member_already_exists: "Sei già iscritto a questa società: accedi con la tua email.",
  fiscal_code_taken: "Questo atleta è già registrato. Chiedi alla segreteria di mandarti un invito.",
  guardian_required: "Chi ha meno di 18 anni lo iscrive un genitore o un tutore: scegli «Iscrivo mio figlio o mia figlia».",
  guardian_declaration_required: "Per iscrivere un minore serve la tua dichiarazione: conferma la casella.",
  invalid_birth_date: "La data di nascita non può essere nel futuro.",
};
