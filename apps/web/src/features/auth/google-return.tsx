"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { ApiError, describeError, type TwoFactorChallenge } from "@/lib/api";
import { useAuth } from "./auth-provider";
import { GOOGLE_RETURN_PATH, readGoogleReturn } from "./google-sign-in";
import { TwoFactorStep } from "./two-factor-step";

const FAILED_MESSAGE = "Accesso con Google non riuscito. Riprova.";
const CANCELLED_MESSAGE = "Hai annullato l'accesso con Google.";

const CODE_MESSAGES: Record<string, string> = {
  invalid_google_token: FAILED_MESSAGE,
  google_email_not_authoritative: "Con questo indirizzo non puoi accedere con Google: usa email e password.",
  google_account_not_found:
    "Nessun account SuiteASD usa l'indirizzo del tuo account Google. Accedi con email e password, oppure chiedi un invito alla tua società.",
  google_sign_in_unavailable: "L'accesso con Google non è attivo.",
};

function describeGoogleError(error: unknown): string {
  const known = error instanceof ApiError && error.code ? CODE_MESSAGES[error.code] : undefined;
  return known ?? describeError(error);
}

/**
 * Where Google sends the person back. The token is taken out of the address at once; the destination asked before leaving
 * becomes `next`, which the guest guard follows as soon as the session is open.
 */
export function GoogleReturn() {
  const { loginWithGoogle, verifyTwoFactor } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const answer = readGoogleReturn(window.location.hash);
    const next = answer.status === "token" ? `?next=${encodeURIComponent(answer.next)}` : "";
    window.history.replaceState(null, "", `${GOOGLE_RETURN_PATH}${next}`);
    const signIn =
      answer.status === "token"
        ? loginWithGoogle({ idToken: answer.idToken, nonce: answer.nonce })
        : Promise.reject(new Error(answer.status));
    signIn.then(setChallenge, (failure: unknown) => {
      if (answer.status === "token") setError(describeGoogleError(failure));
      else setError(answer.status === "cancelled" ? CANCELLED_MESSAGE : FAILED_MESSAGE);
    });
  }, [loginWithGoogle]);

  if (challenge) {
    return (
      <TwoFactorStep
        onVerify={async (code) => {
          await verifyTwoFactor({ challengeToken: challenge.challengeToken, code });
        }}
        onRestart={(message) => {
          setChallenge(null);
          setError(message);
        }}
      />
    );
  }
  if (!error) {
    return (
      <p role="status" className="text-base text-fg-muted">
        Accesso in corso…
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <Alert tone="danger">{error}</Alert>
      <Link
        href="/login"
        className="inline-flex min-h-11 items-center self-start rounded-sm text-sm font-medium text-primary-fg underline-offset-4 hover:underline"
      >
        Torna all&apos;accesso
      </Link>
    </div>
  );
}
