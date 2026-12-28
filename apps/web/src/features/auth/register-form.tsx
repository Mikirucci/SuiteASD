"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useForm, useWatch, type Path } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { KindChoice } from "@/features/iscrizioni/kind-choice";
import { LEGAL_FORMS } from "@/features/societa/society-schema";
import { isOutdated, OUTDATED_MESSAGE, TEXTS_UNAVAILABLE_MESSAGE, useLegalPages, useReloadLegalPages, versionOf } from "@/features/legal/api";
import { LegalLink } from "@/features/legal/legal-link";
import { ApiError, describeError, type PersonalAccountKind, type RegisterBody } from "@/lib/api";
import { useAuth } from "./auth-provider";
import { googleErrorMessage } from "./google-errors";
import { discardGoogleSignUp, forgetGoogleSignUp, type GoogleSignUp } from "./google-sign-in";
import { GoogleSignUpChoice } from "./google-sign-in-button";
import { StepHeading, Stepper, useFormSteps } from "./form-steps";
import { PasswordInput } from "./password-input";
import { googlePersonalSchema, googleRegisterSchema, personalSchema, registerSchema, type RegisterValues } from "./schemas";
import { ATHLETE_RANGES, SPORTS } from "./society-options";
import { useGoogleSignUp } from "./use-google-sign-up";

type Who = "SOCIETY" | PersonalAccountKind;

const SOCIETY_STEPS = ["Chi sei", "Il tuo account", "La società"] as const;
const PERSONAL_STEPS = ["Chi sei", "Il tuo account"] as const;
const WHO_STEP = 0;
const ACCOUNT_STEP = 1;
const SOCIETY_STEP = 2;

type Area = "OFFICE" | "ATHLETES";

const AREAS = [
  { value: "OFFICE", title: "Area segreteria", description: "Società, dirigenti, allenatori e staff." },
  { value: "ATHLETES", title: "Area atleta", description: "Atleti e genitori." },
] as const;

/** The roles inside each area; the first is chosen when the area is picked. */
const ROLES = {
  OFFICE: {
    question: "Qual è il tuo ruolo?",
    choices: [
      { value: "SOCIETY", title: "Registro la mia società", description: "Sarai l'amministratore." },
      { value: "SEGRETERIA", title: "Sono un dirigente o lavoro in segreteria", description: "La società esiste già: ti colleghi con il suo invito." },
      { value: "ALLENATORE", title: "Sono un allenatore", description: "Ti colleghi alla società con il suo invito." },
      { value: "STAFF", title: "Faccio parte dello staff", description: "Ti colleghi alla società con il suo invito." },
    ],
  },
  ATHLETES: {
    question: "Sei l'atleta o il genitore?",
    choices: [
      { value: "ATLETA", title: "Sono un atleta", description: "Ti colleghi alla società con il codice che ti dà." },
      { value: "GENITORE", title: "Sono un genitore o un tutore", description: "Colleghi uno o più figli alla società." },
    ],
  },
} as const;

function areaOf(who: Who): Area {
  return who === "ATLETA" || who === "GENITORE" ? "ATHLETES" : "OFFICE";
}

const ACCOUNT_FIELDS = ["firstName", "lastName", "email", "password", "confirmPassword"] as const;
const SOCIETY_FIELDS = ["societyName", "sport", "legalForm", "athletes"] as const;
const FIELD_NAMES: readonly string[] = [...ACCOUNT_FIELDS, ...SOCIETY_FIELDS, "adultDeclaration"];

const WHO_HEADING_ID = "register-who-heading";
const ROLE_QUESTION_ID = "register-role-question";

/** What the form had when the person gave up the Google account, to keep it in the email and password form. */
interface Resume {
  who: Who;
  values: RegisterValues;
  error: string | null;
}

/** The versions of the legal texts are not loaded: nothing can be accepted or acknowledged yet. */
class TextsUnavailable extends Error {}

/** API paths look like "admin.email": keep the last segment when it is a field of this form. */
function formFieldOf(apiPath: string): Path<RegisterValues> | null {
  const field = apiPath.split(".").pop() ?? "";
  return FIELD_NAMES.includes(field) ? (field as Path<RegisterValues>) : null;
}

function stepOfField(field: Path<RegisterValues>): number {
  return (SOCIETY_FIELDS as readonly string[]).includes(field) ? SOCIETY_STEP : ACCOUNT_STEP;
}

function whoOf(draft: string | undefined): Who {
  const known = [...ROLES.OFFICE.choices, ...ROLES.ATHLETES.choices].find((choice) => choice.value === draft);
  return known?.value ?? "SOCIETY";
}

/** Where the form opens: at the start, or where the person was before leaving for Google or giving it up. */
function firstStep(google: GoogleSignUp | null, resume: Resume | null): number {
  if (resume) return ACCOUNT_STEP;
  if (!google) return WHO_STEP;
  // A personal account ends at the account step, with its two confirmations
  return google.firstName && google.lastName && whoOf(google.draft.who) === "SOCIETY" ? SOCIETY_STEP : ACCOUNT_STEP;
}

export function RegisterForm() {
  const google = useGoogleSignUp();
  const [resume, setResume] = useState<Resume | null>(null);
  return <RegisterSteps key={google ? "google" : "password"} google={google} resume={resume} onGoogleDropped={setResume} />;
}

interface RegisterStepsProps {
  google: GoogleSignUp | null;
  resume: Resume | null;
  onGoogleDropped: (resume: Resume) => void;
}

function RegisterSteps({ google, resume, onGoogleDropped }: RegisterStepsProps) {
  const { register: registerSociety, registerAccount } = useAuth();
  const [formError, setFormError] = useState<string | null>(resume?.error ?? null);
  const [who, setWho] = useState<Who>(resume?.who ?? whoOf(google?.draft.who));
  const personal = who !== "SOCIETY";
  const area = areaOf(who);
  const legalPages = useLegalPages();
  const reloadLegalPages = useReloadLegalPages();
  const {
    register,
    handleSubmit,
    control,
    setError,
    setFocus,
    setValue,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    // Each path checks its own fields; the two schemas share those of the account
    resolver: personal
      ? zodResolver(google ? googlePersonalSchema : personalSchema)
      : zodResolver(google ? googleRegisterSchema : registerSchema),
    defaultValues: resume?.values ?? {
      firstName: google?.firstName ?? "",
      lastName: google?.lastName ?? "",
      email: google?.email ?? "",
      password: "",
      confirmPassword: "",
      societyName: google?.draft.societyName ?? "",
      sport: google?.draft.sport ?? "",
      legalForm: google?.draft.legalForm ?? "",
      athletes: google?.draft.athletes ?? "",
      contractAccepted: false,
      clausesApproved: false,
      adultDeclaration: false,
      privacyRead: false,
    },
  });
  const societyName = useWatch({ control, name: "societyName" }).trim();
  const termsVersion = versionOf(legalPages.data, "termini");
  const dpaVersion = versionOf(legalPages.data, "accordo-trattamento");
  const operatorPrivacyVersion = versionOf(legalPages.data, "privacy-gestore");
  const { step, goTo, headingRef } = useFormSteps<Path<RegisterValues>>(setFocus, firstStep(google, resume));

  /** Keeps what was typed while the form is rebuilt for email and password. */
  const keepForPassword = (error: string | null) =>
    onGoogleDropped({ who, values: { ...getValues(), password: "", confirmPassword: "" }, error });

  const createSociety = async (values: RegisterValues) => {
    if (!termsVersion || !dpaVersion || !operatorPrivacyVersion) throw new TextsUnavailable();
    await registerSociety({
      societyName: values.societyName,
      admin: {
        email: values.email.trim(),
        ...(google ? {} : { password: values.password }),
        firstName: values.firstName,
        lastName: values.lastName,
      },
      legal: { termsVersion, dpaVersion, operatorPrivacyVersion, specificClausesApproved: true },
      ...(google ? { google: { idToken: google.idToken, nonce: google.nonce } } : {}),
      // The values come from the options of the selects
      profile: { sport: values.sport, legalForm: values.legalForm, athletes: values.athletes } as RegisterBody["profile"],
    });
  };

  const createPersonalAccount = async (values: RegisterValues, kind: PersonalAccountKind) => {
    if (!operatorPrivacyVersion) throw new TextsUnavailable();
    await registerAccount({
      kind,
      email: values.email.trim(),
      ...(google ? {} : { password: values.password }),
      firstName: values.firstName,
      lastName: values.lastName,
      adultDeclaration: true,
      privacyVersion: operatorPrivacyVersion,
      ...(google ? { google: { idToken: google.idToken, nonce: google.nonce } } : {}),
    });
  };

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await (who === "SOCIETY" ? createSociety(values) : createPersonalAccount(values, who));
      forgetGoogleSignUp();
    } catch (error) {
      if (error instanceof TextsUnavailable) {
        setFormError(TEXTS_UNAVAILABLE_MESSAGE);
        void legalPages.refetch();
        return;
      }
      const refused = googleErrorMessage(error);
      if (refused) {
        keepForPassword(refused);
        discardGoogleSignUp();
        return;
      }
      if (isOutdated(error)) {
        setValue("contractAccepted", false);
        setValue("clausesApproved", false);
        setValue("privacyRead", false);
        setFormError(OUTDATED_MESSAGE);
        void reloadLegalPages();
        return;
      }
      if (error instanceof ApiError && error.code === "email_taken") {
        setError("email", { message: describeError(error) });
        goTo(ACCOUNT_STEP, "email");
        return;
      }
      if (error instanceof ApiError) {
        let firstField: Path<RegisterValues> | null = null;
        for (const fieldError of error.fieldErrors) {
          const field = formFieldOf(fieldError.path);
          if (!field) continue;
          setError(field, { message: "Valore non valido" });
          if (firstField === null || stepOfField(field) < stepOfField(firstField)) firstField = field;
        }
        // An error on a field of an earlier step sends the user back to it
        if (firstField !== null) {
          if (stepOfField(firstField) < step) goTo(stepOfField(firstField), firstField);
          else setFocus(firstField);
        }
      }
      setFormError(describeError(error));
    }
  });

  const lastStep = personal ? ACCOUNT_STEP : SOCIETY_STEP;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (step === lastStep) {
      void submit(event);
      return;
    }
    event.preventDefault();
    if (step === WHO_STEP) {
      goTo(ACCOUNT_STEP);
      return;
    }
    void trigger([...ACCOUNT_FIELDS], { shouldFocus: true }).then((valid) => {
      if (valid) goTo(SOCIETY_STEP);
    });
  };

  const steps = personal ? PERSONAL_STEPS : SOCIETY_STEPS;
  const back = (
    <Button variant="ghost" size="lg" onClick={() => goTo(step - 1)}>
      Indietro
    </Button>
  );
  const login = (
    <p className="text-center text-sm text-fg-muted">
      Hai già un account?{" "}
      <Link href="/login" className="font-medium text-primary-fg underline-offset-4 hover:underline">
        Accedi
      </Link>
    </p>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Stepper steps={steps} current={step} />
      {formError ? <Alert tone="danger">{formError}</Alert> : null}
      {step === WHO_STEP ? (
        <>
          <StepHeading id={WHO_HEADING_ID} headingRef={headingRef} title="Chi sei?" />
          <div role="radiogroup" aria-labelledby={WHO_HEADING_ID} className="grid gap-3 sm:grid-cols-2">
            {AREAS.map((choice) => (
              <KindChoice
                key={choice.value}
                title={choice.title}
                description={choice.description}
                name="area"
                checked={area === choice.value}
                onChange={() => setWho(ROLES[choice.value].choices[0].value)}
              />
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <p id={ROLE_QUESTION_ID} className="text-sm font-medium text-fg">
              {ROLES[area].question}
            </p>
            <div role="radiogroup" aria-labelledby={ROLE_QUESTION_ID} className="grid gap-2">
              {ROLES[area].choices.map((choice) => (
                <KindChoice
                  key={choice.value}
                  title={choice.title}
                  description={choice.description}
                  name="who"
                  checked={who === choice.value}
                  onChange={() => setWho(choice.value)}
                />
              ))}
            </div>
          </div>
          <Button type="submit" size="lg" fullWidth>
            Continua
          </Button>
        </>
      ) : null}

      {step === ACCOUNT_STEP ? (
        <>
          <StepHeading
            headingRef={headingRef}
            title="Il tuo account"
            description={
              personal
                ? "Con questo account entri nella tua area. Da lì ti colleghi alla società."
                : "Con questo account entri nell'app. Subito dopo inserisci la società."
            }
          />
          <GoogleSignUpChoice
            signUp={google}
            draft={() => ({
              who,
              societyName: getValues("societyName"),
              sport: getValues("sport"),
              legalForm: getValues("legalForm"),
              athletes: getValues("athletes"),
            })}
            onDiscard={() => keepForPassword(null)}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Nome" autoComplete="given-name" required error={errors.firstName?.message} {...register("firstName")} />
            <Input label="Cognome" autoComplete="family-name" required error={errors.lastName?.message} {...register("lastName")} />
          </div>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            readOnly={google !== null}
            error={errors.email?.message}
            {...register("email")}
          />
          {google ? null : (
            <>
              <PasswordInput
                label="Password"
                autoComplete="new-password"
                required
                hint="Almeno 8 caratteri."
                error={errors.password?.message}
                {...register("password")}
              />
              <PasswordInput
                label="Ripeti la password"
                autoComplete="new-password"
                required
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            </>
          )}
          {personal ? (
            <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
              <legend className="sr-only">Conferme</legend>
              <Checkbox label="Ho almeno 18 anni." error={errors.adultDeclaration?.message} {...register("adultDeclaration")} />
              <Checkbox
                label={
                  <>
                    Ho letto la <LegalLink slug="privacy-gestore">Privacy del Gestore</LegalLink>
                    {operatorPrivacyVersion ? ` (versione ${operatorPrivacyVersion})` : ""}.
                  </>
                }
                error={errors.privacyRead?.message}
                {...register("privacyRead")}
              />
            </fieldset>
          ) : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {back}
            <Button type="submit" size="lg" loading={personal && isSubmitting}>
              {personal ? "Crea il mio account" : "Continua"}
            </Button>
          </div>
        </>
      ) : null}

      {step === SOCIETY_STEP ? (
        <>
          <StepHeading
            headingRef={headingRef}
            title="La società"
            description="Dopo crei le squadre e mandi ad atleti e genitori il link per iscriversi."
          />
          <Input
            label="Nome della società"
            autoComplete="organization"
            required
            hint="È il nome che atleti e genitori vedono quando si iscrivono."
            error={errors.societyName?.message}
            {...register("societyName")}
          />
          <Select label="Sport" required placeholder="Scegli" options={SPORTS} error={errors.sport?.message} {...register("sport")} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Tipo di società"
              required
              placeholder="Scegli"
              options={LEGAL_FORMS.map((form) => ({ value: form.value, label: form.value === "OTHER" ? form.label : form.value }))}
              error={errors.legalForm?.message}
              {...register("legalForm")}
            />
            <Select
              label="Quanti atleti"
              required
              placeholder="Scegli"
              options={ATHLETE_RANGES}
              error={errors.athletes?.message}
              {...register("athletes")}
            />
          </div>
          <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
            <legend className="sr-only">Testi da accettare</legend>
            <Checkbox
              label={
                <>
                  Dichiaro di avere i poteri per registrare <strong className="font-semibold">{societyName}</strong> e accetto i{" "}
                  <LegalLink slug="termini">Termini di servizio</LegalLink>
                  {termsVersion ? ` (versione ${termsVersion})` : ""} e l&apos;
                  <LegalLink slug="accordo-trattamento">Accordo di trattamento dei dati</LegalLink>
                  {dpaVersion ? ` (versione ${dpaVersion})` : ""}. Ho letto la <LegalLink slug="privacy-gestore">Privacy del Gestore</LegalLink>, che
                  riguarda anche le novità del prodotto (disattivabili in ogni email).
                </>
              }
              error={errors.contractAccepted?.message}
              {...register("contractAccepted")}
            />
            <Checkbox
              label="Approvo in modo specifico le clausole indicate al punto 13 dei Termini."
              error={errors.clausesApproved?.message}
              {...register("clausesApproved")}
            />
            <p className="text-xs text-fg-muted">
              Come titolare, la società dà l&apos;informativa ai propri tesserati: SuiteASD mette a disposizione il testo e lo mostra nelle iscrizioni e
              negli inviti.
            </p>
          </fieldset>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {back}
            <Button type="submit" size="lg" loading={isSubmitting}>
              Crea la società
            </Button>
          </div>
        </>
      ) : null}
      {login}
    </form>
  );
}
