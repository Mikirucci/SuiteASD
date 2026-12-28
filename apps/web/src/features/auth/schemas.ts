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

const registerFields = z.object({
  firstName: personName("il nome"),
  lastName: personName("il cognome"),
  email,
  password: z
    .string()
    .min(PASSWORD_MIN, `La password deve avere almeno ${PASSWORD_MIN} caratteri`)
    .max(PASSWORD_MAX, `Massimo ${PASSWORD_MAX} caratteri`),
  confirmPassword: z.string().min(1, "Ripeti la password"),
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

const passwords = registerFields.pick({ password: true, confirmPassword: true });

export const registerSchema = registerFields.refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "Le password non coincidono",
  // Checked on the account step too, while the fields of the society are still empty
  when: (payload) => passwords.safeParse(payload.value).success,
});

/** Signing up with Google asks for no password. */
export const googleRegisterSchema = registerFields.extend({ password: z.string(), confirmPassword: z.string() });

export type RegisterValues = z.infer<typeof registerSchema>;
