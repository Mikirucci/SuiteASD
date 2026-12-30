"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, FileCheck2, UserCheck, Users, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useForm, useWatch, type Path } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Checkbox, EmptyState, ErrorState, Input, Select, Skeleton } from "@/components/ui";
import { AccountModeSwitch, type AccountMode } from "@/features/auth/account-mode";
import { useAuth } from "@/features/auth/auth-provider";
import { AuthHeading } from "@/features/auth/auth-frame";
import { StepHeading, Stepper, useFormSteps } from "@/features/auth/form-steps";
import { googleErrorMessage } from "@/features/auth/google-errors";
import { discardGoogleSignUp, forgetGoogleSignUp, type GoogleSignUp } from "@/features/auth/google-sign-in";
import { GoogleSignUpChoice } from "@/features/auth/google-sign-in-button";
import { PasswordInput } from "@/features/auth/password-input";
import { TwoFactorStep } from "@/features/auth/two-factor-step";
import { useGoogleSignUp } from "@/features/auth/use-google-sign-up";
import { isOutdated, OUTDATED_MESSAGE, TEXTS_UNAVAILABLE_MESSAGE, useLegalPages, useReloadLegalPages, versionOf } from "@/features/legal/api";
import {
  DECLARATION_REQUIRED_MESSAGE,
  GuardianNotice,
  guardianDeclarationLabel,
  HEALTH_CONSENT_HINT,
  healthConsentLabel,
  PRIVACY_REQUIRED_MESSAGE,
  PrivacyReadLabel,
} from "@/features/legal/guardian-consent";
import { teamLabel } from "@/features/tesserati/document-format";
import { ApiError, describeError, isTwoFactorChallenge, type TwoFactorChallenge } from "@/lib/api";
import { toDayKey } from "@/lib/dates";
import { enrol, useJoinInfo, type EnrolBody, type JoinInfo } from "./api";
import { KindChoiceGroup } from "./kind-choice";
import { ageOn, GENDERS, GONE_MESSAGES, MIN_SELF_ENROLMENT_AGE, RELATIONS, SERVER_MESSAGES } from "./enrolment";

const name = (label: string) => z.string().trim().min(1, `Inserisci ${label}`).max(80, "Massimo 80 caratteri");

const enrolFields = z.object({
  kind: z.enum(["ATLETA", "GENITORE"]),
  firstName: name("il tuo nome"),
  lastName: name("il tuo cognome"),
  email: z.email("Inserisci un'email valida").max(254, "L'email è troppo lunga"),
  phone: z.string().trim().max(30, "Massimo 30 caratteri"),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri").max(128, "Massimo 128 caratteri"),
  relation: z.enum(["PADRE", "MADRE", "TUTORE", "ALTRO"]),
  athleteFirstName: z.string().trim().max(80, "Massimo 80 caratteri"),
  athleteLastName: z.string().trim().max(80, "Massimo 80 caratteri"),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Inserisci la data di nascita"),
  gender: z.enum(["", "FEMALE", "MALE"]),
  fieldRole: z.string().trim().max(40, "Massimo 40 caratteri"),
  guardianDeclaration: z.boolean(),
  healthDataConsent: z.boolean(),
  privacyRead: z.boolean().refine((value) => value, PRIVACY_REQUIRED_MESSAGE),
});

const childChecks = (
  values: { kind: "ATLETA" | "GENITORE"; athleteFirstName: string; athleteLastName: string; guardianDeclaration: boolean },
  ctx: z.RefinementCtx,
) => {
  if (values.kind === "GENITORE") {
    if (values.athleteFirstName === "") ctx.addIssue({ code: "custom", path: ["athleteFirstName"], message: "Inserisci il nome dell'atleta" });
    if (values.athleteLastName === "") ctx.addIssue({ code: "custom", path: ["athleteLastName"], message: "Inserisci il cognome dell'atleta" });
    if (!values.guardianDeclaration) {
      ctx.addIssue({ code: "custom", path: ["guardianDeclaration"], message: DECLARATION_REQUIRED_MESSAGE });
    }
  }
};

const enrolSchema = enrolFields.superRefine(childChecks);
/** With Google no password is asked. */
const googleEnrolSchema = enrolFields.extend({ password: z.string() }).superRefine(childChecks);

type EnrolValues = z.infer<typeof enrolSchema>;
type EnrolField = Path<EnrolValues>;

const STEPS = ["Chi si iscrive", "Il tuo accesso", "Dati dell'atleta"] as const;
const CHOICE_STEP = 0;
const ACCOUNT_STEP = 1;
const LAST_STEP = STEPS.length - 1;

/** Fields the person fills in the account step: they are checked before moving on to the athlete. */
const ACCOUNT_FIELDS: readonly EnrolField[] = ["firstName", "lastName", "email", "password", "phone", "relation"];

const GAINS: ReadonlyArray<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: FileCheck2, title: "Documenti", text: "carichi il certificato medico e vedi cosa manca." },
  { icon: CalendarCheck, title: "Convocazioni", text: "vedi le partite e gli allenamenti a cui sei convocato." },
  { icon: Wallet, title: "Quote", text: "vedi cosa è stato pagato e cosa resta da pagare." },
];

function describeEnrolError(error: unknown): string {
  if (isOutdated(error)) return OUTDATED_MESSAGE;
  if (error instanceof ApiError) {
    if (error.code && error.code in GONE_MESSAGES) return GONE_MESSAGES[error.code] ?? describeError(error);
    if (error.code && error.code in SERVER_MESSAGES) return SERVER_MESSAGES[error.code] ?? describeError(error);
    if (error.status === 401) return "Questa email ha già un account e la password non coincide: usa quella del tuo account.";
  }
  return describeError(error);
}

/** Where the person goes back to fix what the server refused; null when the current step is the right one. */
function stepToFix(error: unknown): { step: number; field: EnrolField | null } | null {
  if (!(error instanceof ApiError)) return null;
  if (error.code === "guardian_required") return { step: CHOICE_STEP, field: null };
  if (error.code === "member_already_exists") return { step: ACCOUNT_STEP, field: "email" };
  if (error.status === 401) return { step: ACCOUNT_STEP, field: "password" };
  return null;
}

function Closed({ message }: { message: string }) {
  return (
    <EmptyState
      icon={UserCheck}
      title="Link non utilizzabile"
      description={message}
      action={
        <Link href="/login" className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-primary-fg hover:bg-primary-soft">
          Vai all&apos;accesso
        </Link>
      }
    />
  );
}

const CHOICE_HEADING_ID = "enrol-choice-heading";

/** Who the link is for and what the person gets. Whole on the first step; a single line afterwards, so the form stays on the first screen. */
function EnrolIntro({ info, compact }: { info: JoinInfo; compact: boolean }) {
  const team = info.team;
  if (compact) {
    return (
      <h1 className="text-sm font-medium text-fg-muted">
        Iscrizione a <span className="text-fg">{info.society.name}</span>
        {team ? (
          <>
            , squadra <span className="text-fg">{teamLabel(team)}</span>
          </>
        ) : null}
      </h1>
    );
  }
  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-title text-fg">
          Ti stai iscrivendo a {info.society.name}
        </h1>
        {team ? (
          <p className="flex items-center gap-2 text-base font-medium text-fg">
            <Users aria-hidden="true" className="size-5 shrink-0 text-fg-subtle" />
            Entri nella squadra {teamLabel(team)}
          </p>
        ) : null}
      </header>

      <section aria-labelledby="enrol-gains" className="border-y border-line py-4">
        <h2 id="enrol-gains" className="text-sm font-semibold text-fg">
          Alla fine ottieni la tua area personale
        </h2>
        <ul aria-label="La tua area personale" className="mt-3 flex flex-col gap-3">
          {GAINS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 text-sm text-fg-muted">
              <Icon aria-hidden="true" className="size-5 shrink-0 text-fg-subtle" />
              <span>
                <span className="font-medium text-fg">{title}</span>: {text}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function EnrolForm({ code, info, google }: { code: string; info: JoinInfo; google: GoogleSignUp | null }) {
  const router = useRouter();
  const { adoptSession, verifyTwoFactor } = useAuth();
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const legalPages = useLegalPages();
  const reloadLegalPages = useReloadLegalPages();
  const privacyVersion = versionOf(legalPages.data, "privacy");
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    getValues,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EnrolValues>({
    resolver: zodResolver(google ? googleEnrolSchema : enrolSchema),
    defaultValues: {
      kind: google?.draft.kind === "GENITORE" ? "GENITORE" : "ATLETA",
      firstName: google?.firstName ?? "",
      lastName: google?.lastName ?? "",
      email: google?.email ?? "",
      phone: google?.draft.phone ?? "",
      password: "",
      relation: RELATIONS.find((relation) => relation.value === google?.draft.relation)?.value ?? "MADRE",
      athleteFirstName: "",
      athleteLastName: "",
      birthDate: "",
      gender: "",
      fieldRole: "",
      guardianDeclaration: false,
      healthDataConsent: false,
      privacyRead: false,
    },
  });
  const { step, goTo, headingRef } = useFormSteps<EnrolField>(setFocus, google ? ACCOUNT_STEP : CHOICE_STEP);
  const [mode, setMode] = useState<AccountMode>("new");
  const existing = mode === "existing";
  const kind = useWatch({ control, name: "kind" });
  const guardian = kind === "GENITORE";
  const [childFirstName, childLastName] = useWatch({ control, name: ["athleteFirstName", "athleteLastName"] });
  const childName = `${childFirstName} ${childLastName}`.trim();

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    const today = new Date();
    if (values.birthDate > toDayKey(today)) {
      setError("birthDate", { message: "La data di nascita non può essere nel futuro" });
      return;
    }
    if (!guardian && ageOn(values.birthDate, today) < MIN_SELF_ENROLMENT_AGE) {
      setError("birthDate", {
        message: "Se hai meno di 18 anni deve iscriverti un genitore o un tutore: torna indietro e scegli «Iscrivo mio figlio o mia figlia»",
      });
      return;
    }
    if (!privacyVersion) {
      setFormError(TEXTS_UNAVAILABLE_MESSAGE);
      void legalPages.refetch();
      return;
    }
    const body: EnrolBody = {
      kind: values.kind,
      relation: values.relation,
      privacyVersion,
      ...(guardian ? { guardianDeclaration: true } : {}),
      ...(values.healthDataConsent ? { healthDataConsent: true } : {}),
      account: {
        email: values.email.trim(),
        ...(google ? {} : { password: values.password }),
        firstName: values.firstName,
        lastName: values.lastName,
        ...(values.phone ? { phone: values.phone } : {}),
      },
      athlete: {
        birthDate: values.birthDate,
        ...(guardian ? { firstName: values.athleteFirstName, lastName: values.athleteLastName } : {}),
        ...(values.gender === "" ? {} : { gender: values.gender }),
        ...(values.fieldRole ? { fieldRole: values.fieldRole } : {}),
      },
      ...(google ? { google: { idToken: google.idToken, nonce: google.nonce } } : {}),
    };
    try {
      const result = await enrol(code, body);
      if (isTwoFactorChallenge(result)) {
        setChallenge(result);
        return;
      }
      forgetGoogleSignUp();
      await adoptSession(result);
      router.replace("/area-personale");
    } catch (error) {
      const refused = googleErrorMessage(error);
      if (refused) {
        discardGoogleSignUp();
        setFormError(refused);
        return;
      }
      setFormError(describeEnrolError(error));
      if (isOutdated(error)) {
        setValue("privacyRead", false);
        void reloadLegalPages();
      }
      const fix = stepToFix(error);
      if (!fix) return;
      if (fix.field) setError(fix.field, { message: fix.field === "email" ? "Questa email è già iscritta" : "La password non coincide" });
      goTo(fix.step, fix.field);
    }
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (step === LAST_STEP) {
      void submit(event);
      return;
    }
    event.preventDefault();
    if (step === CHOICE_STEP) {
      goTo(ACCOUNT_STEP);
      return;
    }
    void trigger([...ACCOUNT_FIELDS]).then((valid) => {
      if (valid) goTo(step + 1);
    });
  };

  const back = (
    <Button variant="ghost" size="lg" onClick={() => goTo(step - 1)}>
      Indietro
    </Button>
  );
  const forward = (
    <Button type="submit" size="lg">
      Continua
    </Button>
  );

  if (challenge) {
    return (
      <div>
        <AuthHeading
          title="Ancora un passaggio."
          description={`L'iscrizione a ${info.society.name} è registrata. Il tuo account usa la verifica in due passaggi: scrivi il codice che ti abbiamo mandato per entrare.`}
        />
        <TwoFactorStep
          challengeToken={challenge.challengeToken}
          onVerify={async (value) => {
            await verifyTwoFactor({ challengeToken: challenge.challengeToken, code: value });
            router.replace("/area-personale");
          }}
          onRestart={() => router.replace("/login")}
        />
      </div>
    );
  }

  return (
    <>
      <EnrolIntro info={info} compact={step !== CHOICE_STEP} />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <Stepper steps={STEPS} current={step} />
        {formError ? <Alert tone="danger">{formError}</Alert> : null}

        {step === CHOICE_STEP ? (
          <>
            <StepHeading id={CHOICE_HEADING_ID} headingRef={headingRef} title="Chi si iscrive?" />
            <KindChoiceGroup labelledBy={CHOICE_HEADING_ID} registration={register("kind")} />
            <p className="text-sm text-fg-muted">Chi ha meno di 18 anni lo iscrive un genitore o un tutore.</p>
            <Button type="submit" size="lg" fullWidth>
              Continua
            </Button>
          </>
        ) : null}

        {step === ACCOUNT_STEP ? (
          <>
            <StepHeading
              headingRef={headingRef}
              title="Il tuo accesso"
              description={
                guardian
                  ? "Sei il genitore o il tutore. Con questi dati entri nell'area personale e segui tuo figlio o tua figlia."
                  : "Con questi dati entri nella tua area personale."
              }
            />
            {google ? null : <AccountModeSwitch value={mode} onChange={setMode} />}
            <GoogleSignUpChoice
              signUp={google}
              draft={() => ({ kind: getValues("kind"), relation: getValues("relation"), phone: getValues("phone") })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Nome" required autoComplete="given-name" error={errors.firstName?.message} {...register("firstName")} />
              <Input label="Cognome" required autoComplete="family-name" error={errors.lastName?.message} {...register("lastName")} />
            </div>
            {guardian ? <Select label="Tu sei" options={RELATIONS} error={errors.relation?.message} {...register("relation")} /> : null}
            <Input label="Email" type="email" required autoComplete="email" readOnly={google !== null} error={errors.email?.message} {...register("email")} />
            {google ? null : (
              <PasswordInput
                label="Password"
                required
                autoComplete={existing ? "current-password" : "new-password"}
                hint={existing ? "La password del tuo account SuiteASD." : "Almeno 8 caratteri."}
                error={errors.password?.message}
                {...register("password")}
              />
            )}
            <Input label="Telefono" type="tel" autoComplete="tel" hint="Facoltativo." error={errors.phone?.message} {...register("phone")} />
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              {back}
              {forward}
            </div>
          </>
        ) : null}

        {step === LAST_STEP ? (
          <>
            <StepHeading
              headingRef={headingRef}
              title="Dati dell'atleta"
              description={guardian ? "I dati di tuo figlio o tua figlia." : "I tuoi dati sportivi."}
            />
            {guardian ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Nome dell'atleta" required autoComplete="off" error={errors.athleteFirstName?.message} {...register("athleteFirstName")} />
                <Input label="Cognome dell'atleta" required autoComplete="off" error={errors.athleteLastName?.message} {...register("athleteLastName")} />
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Data di nascita" type="date" required max={toDayKey(new Date())} error={errors.birthDate?.message} {...register("birthDate")} />
              <Select label="Genere" placeholder="Non indicato" options={GENDERS} error={errors.gender?.message} {...register("gender")} />
            </div>
            <Input label="Ruolo in campo" hint="Facoltativo, ad esempio Libero." error={errors.fieldRole?.message} {...register("fieldRole")} />
            <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
              <legend className="sr-only">Conferme</legend>
              {guardian ? (
                <>
                  <GuardianNotice />
                  <Checkbox
                    label={guardianDeclarationLabel(childName)}
                    error={errors.guardianDeclaration?.message}
                    {...register("guardianDeclaration")}
                  />
                </>
              ) : null}
              <Checkbox
                label={<PrivacyReadLabel version={privacyVersion} context={{ join: code }} />}
                error={errors.privacyRead?.message}
                {...register("privacyRead")}
              />
              <Checkbox label={healthConsentLabel(guardian ? childName : null)} hint={HEALTH_CONSENT_HINT} {...register("healthDataConsent")} />
            </fieldset>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              {back}
              <Button type="submit" size="lg" loading={isSubmitting}>
                Completa l&apos;iscrizione
              </Button>
            </div>
          </>
        ) : null}
      </form>
    </>
  );
}

/** Public page of an enrolment link: who it is for, what the person gets, and the steps that create the account and the member in one go. */
export function EnrolPage({ code }: { code: string }) {
  const info = useJoinInfo(code);
  const google = useGoogleSignUp();
  const router = useRouter();
  const { me } = useAuth();
  // Someone with an account and no society yet does not type it again: the code is used from their dashboard
  const unlinked = me !== null && me.society === null;

  useEffect(() => {
    if (unlinked) router.replace(`/area-personale?codice=${encodeURIComponent(code)}`);
  }, [unlinked, code, router]);

  if (info.isLoading) {
    return (
      <div role="status" aria-label="Caricamento del link" className="flex flex-col gap-4">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    );
  }
  if (info.error) {
    const error = info.error;
    if (error.status === 410) return <Closed message={(error.code && GONE_MESSAGES[error.code]) || "Questo link non è più valido."} />;
    if (error.status === 404) return <Closed message="Questo link non esiste. Controlla di averlo copiato per intero o chiedi alla società di mandartelo di nuovo." />;
    return <ErrorState message={describeError(error)} onRetry={() => void info.refetch()} />;
  }
  if (!info.data) return null;

  return (
    <div className="flex flex-col gap-6">
      <EnrolForm key={google ? "google" : "password"} code={code} info={info.data} google={google} />
      <p className="text-center text-sm text-fg-muted">
        Hai già un account?{" "}
        <Link href="/login" className="font-medium text-primary-fg underline underline-offset-2">
          Accedi
        </Link>
      </p>
    </div>
  );
}
