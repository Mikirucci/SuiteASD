"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BellRing, Link2, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useForm, useWatch, type Path } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { isOutdated, OUTDATED_MESSAGE, TEXTS_UNAVAILABLE_MESSAGE, useLegalPages, useReloadLegalPages, versionOf } from "@/features/legal/api";
import { LegalLink } from "@/features/legal/legal-link";
import { ApiError, describeError } from "@/lib/api";
import { useAuth } from "./auth-provider";
import { googleErrorMessage } from "./google-errors";
import { discardGoogleSignUp, forgetGoogleSignUp, type GoogleSignUp } from "./google-sign-in";
import { GoogleSignUpChoice } from "./google-sign-in-button";
import { StepHeading, Stepper, useFormSteps } from "./form-steps";
import { PasswordInput } from "./password-input";
import { googleRegisterSchema, registerSchema, type RegisterValues } from "./schemas";
import { useGoogleSignUp } from "./use-google-sign-up";

const FIELD_NAMES: readonly string[] = ["societyName", "firstName", "lastName", "email", "password"];

const STEPS = ["La tua società", "Il tuo accesso"] as const;
const LAST_STEP = STEPS.length - 1;

const AFTER_REGISTRATION: ReadonlyArray<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Users, title: "Crei le squadre", text: "Aggiungi le squadre della società dalla pagina Squadre." },
  { icon: Link2, title: "Inviti gli atleti con un link", text: "Atleti e genitori si iscrivono da soli e trovano subito la loro area personale." },
  { icon: BellRing, title: "L'app ricorda quote e scadenze", text: "Ti avvisa delle quote da incassare e dei certificati in scadenza." },
];

/** API paths look like "admin.email": keep the last segment when it is a field of this form. */
function formFieldOf(apiPath: string): Path<RegisterValues> | null {
  const field = apiPath.split(".").pop() ?? "";
  return FIELD_NAMES.includes(field) ? (field as Path<RegisterValues>) : null;
}

function stepOfField(field: Path<RegisterValues>): number {
  return field === "societyName" ? 0 : 1;
}

function AfterRegistration() {
  return (
    <section aria-labelledby="after-registration" className="mt-10 border-t border-line pt-6">
      <h2 id="after-registration" className="text-sm font-semibold text-fg">
        Cosa succede dopo
      </h2>
      <ul aria-labelledby="after-registration" className="mt-4 flex flex-col gap-4">
        {AFTER_REGISTRATION.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3">
            <Icon aria-hidden="true" className="size-5 shrink-0 text-fg-subtle" />
            <p className="min-w-0 text-sm text-fg-muted">
              <span className="block font-medium text-fg">{title}</span>
              {text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RegisterForm() {
  const google = useGoogleSignUp();
  return <RegisterSteps key={google ? "google" : "password"} google={google} />;
}

function RegisterSteps({ google }: { google: GoogleSignUp | null }) {
  const { register: registerSociety } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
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
    resolver: zodResolver(google ? googleRegisterSchema : registerSchema),
    defaultValues: {
      societyName: google?.draft.societyName ?? "",
      firstName: google?.firstName ?? "",
      lastName: google?.lastName ?? "",
      email: google?.email ?? "",
      password: "",
      confirmPassword: "",
      contractAccepted: false,
      clausesApproved: false,
    },
  });
  const societyName = useWatch({ control, name: "societyName" }).trim();
  const termsVersion = versionOf(legalPages.data, "termini");
  const dpaVersion = versionOf(legalPages.data, "accordo-trattamento");
  const operatorPrivacyVersion = versionOf(legalPages.data, "privacy-gestore");
  const { step, goTo, headingRef } = useFormSteps<Path<RegisterValues>>(setFocus);

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    if (!termsVersion || !dpaVersion || !operatorPrivacyVersion) {
      setFormError(TEXTS_UNAVAILABLE_MESSAGE);
      void legalPages.refetch();
      return;
    }
    try {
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
      });
      forgetGoogleSignUp();
    } catch (error) {
      const refused = googleErrorMessage(error);
      if (refused) {
        discardGoogleSignUp();
        setFormError(refused);
        return;
      }
      if (isOutdated(error)) {
        setValue("contractAccepted", false);
        setValue("clausesApproved", false);
        setFormError(OUTDATED_MESSAGE);
        void reloadLegalPages();
        return;
      }
      if (error instanceof ApiError && error.code === "email_taken") {
        setError("email", { message: describeError(error) });
        setFocus("email");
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
        // An error on a field of the first step sends the user back to it
        if (firstField !== null) {
          if (stepOfField(firstField) < step) goTo(stepOfField(firstField), firstField);
          else setFocus(firstField);
        }
      }
      setFormError(describeError(error));
    }
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (step < LAST_STEP) {
      event.preventDefault();
      void trigger("societyName").then((valid) => {
        if (valid) goTo(step + 1);
      });
      return;
    }
    void submit(event);
  };

  return (
    <div>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <Stepper steps={STEPS} current={step} />
        {formError ? <Alert tone="danger">{formError}</Alert> : null}
        {step === 0 ? (
          <>
            <StepHeading
              headingRef={headingRef}
              title="La tua società"
              description="Il nome con cui atleti e genitori vedranno la società quando si iscrivono."
            />
            <GoogleSignUpChoice signUp={google} draft={() => ({ societyName: getValues("societyName") })} />
            <Input
              label="Nome della società"
              autoComplete="organization"
              required
              error={errors.societyName?.message}
              {...register("societyName")}
            />
            <Button type="submit" size="lg" fullWidth>
              Continua
            </Button>
          </>
        ) : (
          <>
            <StepHeading
              headingRef={headingRef}
              title="Il tuo accesso"
              description="Sarai l'amministratore della società. Con questi dati entri nell'app."
            />
            {google ? <GoogleSignUpChoice signUp={google} draft={() => ({})} /> : null}
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Nome"
                autoComplete="given-name"
                required
                error={errors.firstName?.message}
                {...register("firstName")}
              />
              <Input
                label="Cognome"
                autoComplete="family-name"
                required
                error={errors.lastName?.message}
                {...register("lastName")}
              />
            </div>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              readOnly={google !== null}
              hint="Sarà l'accesso dell'amministratore della società."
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
              <Button variant="ghost" size="lg" onClick={() => goTo(step - 1)}>
                Indietro
              </Button>
              <Button type="submit" size="lg" loading={isSubmitting}>
                Crea la società
              </Button>
            </div>
          </>
        )}
        <p className="text-center text-sm text-fg-muted">
          Hai già un account?{" "}
          <Link href="/login" className="font-medium text-primary-fg underline-offset-4 hover:underline">
            Accedi
          </Link>
        </p>
      </form>
      <AfterRegistration />
    </div>
  );
}
