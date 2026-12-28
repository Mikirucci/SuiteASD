"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MailX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Checkbox, EmptyState, ErrorState, Input, Skeleton } from "@/components/ui";
import { AccountModeSwitch, type AccountMode } from "@/features/auth/account-mode";
import { useAuth } from "@/features/auth/auth-provider";
import { hasAdministration } from "@/features/auth/areas";
import { AuthHeading } from "@/features/auth/auth-frame";
import { googleErrorMessage } from "@/features/auth/google-errors";
import { discardGoogleSignUp, forgetGoogleSignUp, type GoogleSignUp } from "@/features/auth/google-sign-in";
import { GoogleSignUpChoice } from "@/features/auth/google-sign-in-button";
import { PasswordInput } from "@/features/auth/password-input";
import { useGoogleSignUp } from "@/features/auth/use-google-sign-up";
import { isOutdated, OUTDATED_MESSAGE, TEXTS_UNAVAILABLE_MESSAGE, useLegalPages, useReloadLegalPages, versionOf } from "@/features/legal/api";
import { LegalLink } from "@/features/legal/legal-link";
import { ROLE_LABELS } from "@/features/shell/role-labels";
import { TwoFactorStep } from "@/features/auth/two-factor-step";
import { ApiError, describeError, isTwoFactorChallenge, type Role, type TwoFactorChallenge } from "@/lib/api";
import { acceptInvitation, useInvitationInfo, type InvitationInfo } from "./api";

const name = z.string().trim().max(80, "Massimo 80 caratteri");
const PROFILE_MESSAGE = "Scrivilo: serve per creare il tuo accesso.";

const baseSchema = z.object({
  firstName: name,
  lastName: name,
  email: z.string().trim(),
  password: z.string().min(8, "La password deve avere almeno 8 caratteri").max(128, "Massimo 128 caratteri"),
  privacyRead: z.boolean().refine((value) => value, "Conferma di aver letto l'informativa privacy"),
});

const requiredName = name.min(1, PROFILE_MESSAGE);

/**
 * A link that names nobody asks for the email: the account is made with it. A new account needs a name; with Google no
 * password is asked, and the account may already exist.
 */
function schemaFor(needsEmail: boolean, google: boolean, mode: AccountMode) {
  const askedName = mode === "new" && !google ? requiredName : name;
  return baseSchema.extend({
    firstName: askedName,
    lastName: askedName,
    email: needsEmail ? z.email("Inserisci un'email valida").max(254, "L'email è troppo lunga") : baseSchema.shape.email,
    password: google ? z.string() : baseSchema.shape.password,
  });
}

type AcceptValues = z.infer<typeof baseSchema>;

const UNUSABLE_MESSAGES: Record<string, string> = {
  invitation_expired: "Questo invito è scaduto. Chiedi a chi ti ha invitato di mandartene uno nuovo.",
  invitation_revoked: "Questo invito è stato annullato. Chiedi a chi ti ha invitato di mandartene uno nuovo.",
  invitation_used: "Questo invito è già stato usato. Se hai già creato il tuo accesso, entra dalla pagina di accesso.",
};

const DEFAULT_UNUSABLE_MESSAGE = "È scaduto, è stato revocato oppure è già stato usato. Chiedi a chi ti ha invitato di mandartene uno nuovo.";
const NOT_FOUND_MESSAGE = "Questo invito non esiste. Controlla di aver copiato il link per intero o chiedi di mandartelo di nuovo.";

function Unusable({ message = DEFAULT_UNUSABLE_MESSAGE }: { message?: string }) {
  return (
    <EmptyState
      icon={MailX}
      title="Invito non utilizzabile"
      description={message}
      action={
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-primary-fg hover:bg-primary-soft"
        >
          Vai all&apos;accesso
        </Link>
      }
    />
  );
}

function AcceptForm({ token, info, google }: { token: string; info: InvitationInfo; google: GoogleSignUp | null }) {
  const router = useRouter();
  const { adoptSession, verifyTwoFactor } = useAuth();
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null);
  const enter = (roles: readonly Role[]) => router.replace(hasAdministration(roles) ? "/" : "/area-personale");
  const [formError, setFormError] = useState<string | null>(null);
  const [unusable, setUnusable] = useState(false);
  const needsEmail = info.maskedEmail === null;
  const legalPages = useLegalPages();
  const reloadLegalPages = useReloadLegalPages();
  const privacyVersion = versionOf(legalPages.data, "privacy");
  const [mode, setMode] = useState<AccountMode>("new");
  const existing = mode === "existing" && !google;
  const schema = useMemo(() => schemaFor(needsEmail, google !== null, mode), [needsEmail, google, mode]);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AcceptValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: google?.firstName ?? "",
      lastName: google?.lastName ?? "",
      email: google?.email ?? "",
      password: "",
      privacyRead: false,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    if (!privacyVersion) {
      setFormError(TEXTS_UNAVAILABLE_MESSAGE);
      void legalPages.refetch();
      return;
    }
    try {
      const result = await acceptInvitation({
        token,
        ...(google ? { google: { idToken: google.idToken, nonce: google.nonce } } : { password: values.password }),
        privacyVersion,
        ...(needsEmail ? { email: values.email } : {}),
        ...(!existing && values.firstName ? { firstName: values.firstName } : {}),
        ...(!existing && values.lastName ? { lastName: values.lastName } : {}),
      });
      if (isTwoFactorChallenge(result)) {
        setChallenge(result);
        return;
      }
      forgetGoogleSignUp();
      await adoptSession(result);
      enter(result.roles);
    } catch (error) {
      if (isOutdated(error)) {
        setValue("privacyRead", false);
        setFormError(OUTDATED_MESSAGE);
        void reloadLegalPages();
        return;
      }
      const refused = googleErrorMessage(error);
      if (refused) {
        discardGoogleSignUp();
        setFormError(refused);
        return;
      }
      if (error instanceof ApiError) {
        if (error.code === "invalid_invitation") {
          setUnusable(true);
          return;
        }
        if (error.code === "email_required") {
          setError("email", { message: "Scrivi la tua email: serve per creare il tuo accesso." });
          return;
        }
        if (error.code === "profile_required") {
          setMode("new");
          setError("firstName", { message: PROFILE_MESSAGE });
          setError("lastName", { message: PROFILE_MESSAGE });
          setFormError("Per creare il tuo accesso servono nome e cognome.");
          return;
        }
        if (error.status === 401) {
          setFormError("Questa email ha già un account e la password non coincide: scrivi la password del tuo account.");
          return;
        }
      }
      setFormError(describeError(error));
    }
  });

  if (unusable) return <Unusable />;

  if (challenge) {
    return (
      <div>
        <AuthHeading
          title="Ancora un passaggio."
          description={`Il tuo account usa la verifica in due passaggi: scrivi il codice che ti abbiamo mandato per entrare in ${info.society.name}.`}
        />
        <TwoFactorStep
          challengeToken={challenge.challengeToken}
          onVerify={async (code) => {
            const session = await verifyTwoFactor({ challengeToken: challenge.challengeToken, code });
            enter(session.roles);
          }}
          onRestart={(message) => {
            setChallenge(null);
            setFormError(message);
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <AuthHeading
        title={`Sei stato invitato da ${info.society.name} come ${ROLE_LABELS[info.role].toLowerCase()}.`}
        description={
          info.maskedEmail
            ? `L'invito è per ${info.maskedEmail}. Crea il tuo account, o accedi se ne hai già uno.`
            : "Crea il tuo account, o accedi se ne hai già uno."
        }
      />
      <form onSubmit={onSubmit} noValidate aria-label="Accetta l'invito" className="flex flex-col gap-4">
        {google ? null : <AccountModeSwitch value={mode} onChange={setMode} />}
        {formError ? <Alert tone="danger">{formError}</Alert> : null}
        <GoogleSignUpChoice signUp={google} draft={() => ({})} />
        {needsEmail ? (
          <Input
            label="Email"
            type="email"
            inputMode="email"
            required
            autoComplete="email"
            readOnly={google !== null}
            hint="Con questa email entrerai nella piattaforma."
            error={errors.email?.message}
            {...register("email")}
          />
        ) : null}
        {existing ? null : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Nome" required={!google} autoComplete="given-name" error={errors.firstName?.message} {...register("firstName")} />
            <Input label="Cognome" required={!google} autoComplete="family-name" error={errors.lastName?.message} {...register("lastName")} />
          </div>
        )}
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
        <Checkbox
          label={
            <>
              Ho letto l&apos;
              <LegalLink slug="privacy" context={{ invitation: token }}>
                informativa privacy
              </LegalLink>{" "}
              di {info.society.name}
              {privacyVersion ? ` (versione ${privacyVersion})` : ""}.
            </>
          }
          error={errors.privacyRead?.message}
          {...register("privacyRead")}
        />
        <Button type="submit" size="lg" loading={isSubmitting} fullWidth>
          Entra nella società
        </Button>
      </form>
    </div>
  );
}

/** Public page of an invitation link: says who invites and as what, then sets the password (and the name, for a new account) and signs the person in. */
export function AcceptInvitationPage({ token }: { token: string }) {
  const info = useInvitationInfo(token);
  const google = useGoogleSignUp();
  const router = useRouter();
  const { me } = useAuth();
  // Already signed in without a society: the invitation is accepted from their own dashboard, with no second account
  const unlinked = me !== null && me.society === null;

  useEffect(() => {
    if (unlinked) router.replace(`/area-personale?codice=${encodeURIComponent(`/invito/${token}`)}`);
  }, [unlinked, router, token]);

  if (info.isLoading || unlinked) {
    return (
      <div role="status" aria-label="Caricamento dell'invito" className="flex flex-col gap-4">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    );
  }
  if (info.error) {
    const { status, code } = info.error;
    if (status === 410) return <Unusable message={(code && UNUSABLE_MESSAGES[code]) || DEFAULT_UNUSABLE_MESSAGE} />;
    if (status === 404) return <Unusable message={NOT_FOUND_MESSAGE} />;
    return <ErrorState message={describeError(info.error)} onRetry={() => void info.refetch()} />;
  }
  if (!info.data) return null;
  return <AcceptForm key={google ? "google" : "password"} token={token} info={info.data} google={google} />;
}
