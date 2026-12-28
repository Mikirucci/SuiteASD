"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Checkbox, ErrorState, Input, Select, Skeleton } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { isOutdated, OUTDATED_MESSAGE, TEXTS_UNAVAILABLE_MESSAGE, useLegalPages, useReloadLegalPages, versionOf } from "@/features/legal/api";
import {
  DECLARATION_REQUIRED_MESSAGE,
  GuardianNotice,
  guardianDeclarationLabel,
  PRIVACY_REQUIRED_MESSAGE,
  PrivacyReadLabel,
} from "@/features/legal/guardian-consent";
import { teamLabel } from "@/features/tesserati/document-format";
import { ApiError, describeError, type PersonalAccountKind } from "@/lib/api";
import { toDayKey } from "@/lib/dates";
import { linkToSociety, useJoinInfo, type JoinInfo } from "./api";
import { ageOn, GENDERS, GONE_MESSAGES, MIN_SELF_ENROLMENT_AGE, RELATIONS, SERVER_MESSAGES } from "./enrolment";
import { joinCode } from "./join-code";
import { KindChoiceGroup } from "./kind-choice";

const NOT_A_CODE = "Non è un codice di SuiteASD. Copialo per intero dal messaggio della tua società.";

const LINK_MESSAGES: Record<string, string> = {
  ...GONE_MESSAGES,
  ...SERVER_MESSAGES,
  member_already_exists: "Risulti già iscritto a questa società. Chiedi alla segreteria di controllare.",
  guardian_required: "Chi ha meno di 18 anni lo iscrive un genitore o un tutore dal proprio account.",
  already_linked: "Il tuo account è già collegato a una società: esci e accedi di nuovo.",
};

function describeLinkError(error: unknown): string {
  if (isOutdated(error)) return OUTDATED_MESSAGE;
  const known = error instanceof ApiError && error.code ? LINK_MESSAGES[error.code] : undefined;
  return known ?? describeError(error);
}

const childName = z.string().trim().max(80, "Massimo 80 caratteri");

const linkSchema = z
  .object({
    kind: z.enum(["ATLETA", "GENITORE"]),
    relation: z.enum(["PADRE", "MADRE", "TUTORE", "ALTRO"]),
    athleteFirstName: childName,
    athleteLastName: childName,
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Inserisci la data di nascita"),
    gender: z.enum(["", "FEMALE", "MALE"]),
    fieldRole: z.string().trim().max(40, "Massimo 40 caratteri"),
    phone: z.string().trim().max(30, "Massimo 30 caratteri"),
    guardianDeclaration: z.boolean(),
    privacyRead: z.boolean().refine((value) => value, PRIVACY_REQUIRED_MESSAGE),
  })
  .superRefine((values, ctx) => {
    if (values.kind !== "GENITORE") return;
    if (values.athleteFirstName === "") ctx.addIssue({ code: "custom", path: ["athleteFirstName"], message: "Inserisci il nome dell'atleta" });
    if (values.athleteLastName === "") ctx.addIssue({ code: "custom", path: ["athleteLastName"], message: "Inserisci il cognome dell'atleta" });
    if (!values.guardianDeclaration) ctx.addIssue({ code: "custom", path: ["guardianDeclaration"], message: DECLARATION_REQUIRED_MESSAGE });
  });

type LinkValues = z.infer<typeof linkSchema>;

const CHOICE_HEADING_ID = "link-choice-heading";

function LinkForm({ code, info, signedUpAs, onBack }: { code: string; info: JoinInfo; signedUpAs: PersonalAccountKind; onBack: () => void }) {
  const { adoptSession } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const legalPages = useLegalPages();
  const reloadLegalPages = useReloadLegalPages();
  const privacyVersion = versionOf(legalPages.data, "privacy");
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LinkValues>({
    resolver: zodResolver(linkSchema),
    defaultValues: {
      kind: signedUpAs,
      relation: "MADRE",
      athleteFirstName: "",
      athleteLastName: "",
      birthDate: "",
      gender: "",
      fieldRole: "",
      phone: "",
      guardianDeclaration: false,
      privacyRead: false,
    },
  });
  const [kind, firstName, lastName] = useWatch({ control, name: ["kind", "athleteFirstName", "athleteLastName"] });
  const guardian = kind === "GENITORE";

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    const today = new Date();
    if (values.birthDate > toDayKey(today)) {
      setError("birthDate", { message: "La data di nascita non può essere nel futuro" });
      return;
    }
    if (!guardian && ageOn(values.birthDate, today) < MIN_SELF_ENROLMENT_AGE) {
      setError("birthDate", { message: LINK_MESSAGES.guardian_required });
      return;
    }
    if (!privacyVersion) {
      setFormError(TEXTS_UNAVAILABLE_MESSAGE);
      void legalPages.refetch();
      return;
    }
    try {
      const session = await linkToSociety({
        code,
        kind: values.kind,
        relation: values.relation,
        privacyVersion,
        ...(guardian ? { guardianDeclaration: true } : {}),
        ...(values.phone ? { phone: values.phone } : {}),
        athlete: {
          birthDate: values.birthDate,
          ...(guardian ? { firstName: values.athleteFirstName, lastName: values.athleteLastName } : {}),
          ...(values.gender === "" ? {} : { gender: values.gender }),
          ...(values.fieldRole ? { fieldRole: values.fieldRole } : {}),
        },
      });
      // The dashboard unlocks as soon as the new session is in place
      await adoptSession(session);
    } catch (error) {
      setFormError(describeLinkError(error));
      if (isOutdated(error)) {
        setValue("privacyRead", false);
        void reloadLegalPages();
      }
    }
  });

  return (
    <form onSubmit={submit} noValidate aria-label="Collega l'account alla società" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold text-fg">{info.society.name}</h3>
        {info.team ? <p className="text-sm text-fg-muted">Squadra {teamLabel(info.team)}</p> : null}
      </div>
      {formError ? <Alert tone="danger">{formError}</Alert> : null}
      <div className="flex flex-col gap-3">
        <p id={CHOICE_HEADING_ID} className="text-sm font-medium text-fg">
          Chi si iscrive?
        </p>
        <KindChoiceGroup labelledBy={CHOICE_HEADING_ID} registration={register("kind")} />
      </div>
      {guardian ? (
        <>
          <Select label="Tu sei" options={RELATIONS} error={errors.relation?.message} {...register("relation")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Nome dell'atleta" required autoComplete="off" error={errors.athleteFirstName?.message} {...register("athleteFirstName")} />
            <Input label="Cognome dell'atleta" required autoComplete="off" error={errors.athleteLastName?.message} {...register("athleteLastName")} />
          </div>
        </>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Data di nascita" type="date" required max={toDayKey(new Date())} error={errors.birthDate?.message} {...register("birthDate")} />
        <Select label="Genere" placeholder="Non indicato" options={GENDERS} error={errors.gender?.message} {...register("gender")} />
        <Input label="Ruolo in campo" hint="Facoltativo, ad esempio Libero." error={errors.fieldRole?.message} {...register("fieldRole")} />
        <Input label="Telefono" type="tel" autoComplete="tel" hint="Facoltativo." error={errors.phone?.message} {...register("phone")} />
      </div>
      <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
        <legend className="sr-only">Conferme</legend>
        {guardian ? (
          <>
            <GuardianNotice />
            <Checkbox
              label={guardianDeclarationLabel(`${firstName} ${lastName}`.trim())}
              error={errors.guardianDeclaration?.message}
              {...register("guardianDeclaration")}
            />
          </>
        ) : null}
        <Checkbox label={<PrivacyReadLabel version={privacyVersion} context={{ join: code }} />} error={errors.privacyRead?.message} {...register("privacyRead")} />
      </fieldset>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" size="lg" onClick={onBack}>
          Cambia codice
        </Button>
        <Button type="submit" size="lg" loading={isSubmitting}>
          Sblocca la mia area
        </Button>
      </div>
    </form>
  );
}

/** What the code is for, then the data of the athlete: nothing of the society is shown until the code is right. */
function FoundSociety({ code, signedUpAs, onBack }: { code: string; signedUpAs: PersonalAccountKind; onBack: () => void }) {
  const info = useJoinInfo(code);
  if (info.isLoading) {
    return (
      <div role="status" aria-label="Controllo del codice" className="flex flex-col gap-4">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-11 w-full" />
      </div>
    );
  }
  if (info.error) {
    const { status, code: reason } = info.error;
    const refused = status === 404 ? "Questo codice non esiste. Controlla di averlo copiato per intero." : status === 410 ? (reason && GONE_MESSAGES[reason]) || "Questo codice non è più valido." : null;
    const again = (
      <Button variant="secondary" onClick={onBack}>
        Prova con un altro codice
      </Button>
    );
    return refused ? (
      <div className="flex flex-col items-start gap-3">
        <Alert tone="danger">{refused}</Alert>
        {again}
      </div>
    ) : (
      <ErrorState message={describeError(info.error)} onRetry={() => void info.refetch()} />
    );
  }
  return info.data ? <LinkForm code={code} info={info.data} signedUpAs={signedUpAs} onBack={onBack} /> : null;
}

/** The section that unlocks the area: a code or a link from the administrator of the society. */
export function LinkSociety({ signedUpAs, initialCode }: { signedUpAs: PersonalAccountKind; initialCode: string | null }) {
  const [code, setCode] = useState<string | null>(initialCode);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = joinCode(typed);
    if (found) setCode(found);
    else setError(NOT_A_CODE);
  }

  if (code) return <FoundSociety code={code} signedUpAs={signedUpAs} onBack={() => setCode(null)} />;

  return (
    <form onSubmit={search} noValidate className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="flex-1">
        <Input
          label="Codice o link della società"
          autoComplete="off"
          required
          hint="Te lo dà l'amministratore o la segreteria."
          value={typed}
          error={error ?? undefined}
          onChange={(event) => {
            setTyped(event.target.value);
            setError(null);
          }}
        />
      </div>
      <Button type="submit" size="lg" className="sm:mt-6">
        Continua
      </Button>
    </form>
  );
}
