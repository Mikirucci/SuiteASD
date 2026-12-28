import { z } from "zod";

/** Limits mirror the API (the backend auth schema) so most mistakes are caught before the request. */
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;

const email = z.email("Inserisci un'email valida").max(254, "L'email è troppo lunga");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Inserisci la password").max(PASSWORD_MAX),
});

export type LoginValues = z.infer<typeof loginSchema>;

const personName = (label: string) =>
  z.string().trim().min(1, `Inserisci ${label}`).max(80, "Massimo 80 caratteri");

const chosen = (message: string) => z.string().min(1, message);

const accountFields = z.object({
  firstName: personName("il nome"),
  lastName: personName("il cognome"),
  email,
  password: z
    .string()
    .min(PASSWORD_MIN, `La password deve avere almeno ${PASSWORD_MIN} caratteri`)
    .max(PASSWORD_MAX, `Massimo ${PASSWORD_MAX} caratteri`),
  confirmPassword: z.string().min(1, "Ripeti la password"),
});

const passwords = accountFields.pick({ password: true, confirmPassword: true });

const samePasswords = (values: { password: string; confirmPassword: string }) => values.password === values.confirmPassword;

const MISMATCH = {
  path: ["confirmPassword"],
  message: "Le password non coincidono",
  // Checked on the account step too, while the fields that follow are still empty
  when: (payload: { value: unknown }) => passwords.safeParse(payload.value).success,
};

/** Signing up with Google asks for no password. */
const NO_PASSWORD = { password: z.string(), confirmPassword: z.string() };

/** The fields of each path are left unchecked by the other, so both forms hold the same values. */
const UNCHECKED_SOCIETY = {
  societyName: z.string(),
  sport: z.string(),
  legalForm: z.string(),
  athletes: z.string(),
  contractAccepted: z.boolean(),
  clausesApproved: z.boolean(),
};
const UNCHECKED_PERSONAL = { adultDeclaration: z.boolean(), privacyRead: z.boolean() };

/** A society and its first administrator. */
const societyFields = accountFields.extend({
  ...UNCHECKED_PERSONAL,
  societyName: z
    .string()
    .trim()
    .min(2, "Il nome della società deve avere almeno 2 caratteri")
    .max(120, "Massimo 120 caratteri"),
  sport: chosen("Scegli lo sport"),
  legalForm: chosen("Scegli il tipo di società"),
  athletes: chosen("Indica quanti atleti avete"),
  contractAccepted: z.boolean().refine((value) => value, "Per creare la società servono i poteri per farlo e l'accettazione dei testi"),
  clausesApproved: z.boolean().refine((value) => value, "Approva le clausole indicate al punto 13 dei Termini"),
});

/** The account of an athlete or a guardian, with no society yet. */
const personalFields = accountFields.extend({
  ...UNCHECKED_SOCIETY,
  adultDeclaration: z.boolean().refine((value) => value, "Per creare un account devi avere almeno 18 anni"),
  privacyRead: z.boolean().refine((value) => value, "Conferma di aver letto la Privacy del Gestore"),
});

export const registerSchema = societyFields.refine(samePasswords, MISMATCH);
export const googleRegisterSchema = societyFields.extend(NO_PASSWORD);
export const personalSchema = personalFields.refine(samePasswords, MISMATCH);
export const googlePersonalSchema = personalFields.extend(NO_PASSWORD);

export type RegisterValues = z.infer<typeof registerSchema>;
