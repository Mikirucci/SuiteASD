"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { authApi } from "@/lib/api";
import { discardGoogleSignUp, startGoogleSignIn, type GoogleSignUp, type SignUpDraft } from "./google-sign-in";

/** The Google mark, in its own colors as the Google branding rules ask. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** The client id of Google, or null while the sign-in with Google is off (or unknown). */
function useGoogleClientId(): string | null {
  const [clientId, setClientId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    // Without an answer there is simply no button: email and password keep working
    authApi.googleSettings(controller.signal).then(
      (settings) => setClientId(settings.clientId),
      () => undefined,
    );
    return () => controller.abort();
  }, []);

  return clientId;
}

function LeaveForGoogle({ clientId, next, draft }: { clientId: string; next: () => string; draft?: () => SignUpDraft }) {
  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      fullWidth
      onClick={() => window.location.assign(startGoogleSignIn(clientId, next(), draft?.()))}
    >
      <GoogleMark />
      Continua con Google
    </Button>
  );
}

/** Separates the way through Google, always first, from the one with email and password. */
function OrDivider() {
  return (
    <p className="flex items-center gap-3 text-sm text-fg-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
      oppure
    </p>
  );
}

/** At the top of the login form: shown only when the server has Google configured. */
export function GoogleSignInButton() {
  const next = useSearchParams().get("next");
  const clientId = useGoogleClientId();

  if (!clientId) return null;
  return (
    <>
      <LeaveForGoogle clientId={clientId} next={() => next ?? "/"} />
      <OrDivider />
    </>
  );
}

/**
 * At the top of the account part of a sign-up form: the way to go on with Google, or, once back from Google, the account
 * in use and the way to give it up. `draft` is what the form wants to find again; `onDiscard` runs before the form goes
 * back to email and password.
 */
export function GoogleSignUpChoice({ signUp, draft, onDiscard }: { signUp: GoogleSignUp | null; draft: () => SignUpDraft; onDiscard?: () => void }) {
  const clientId = useGoogleClientId();

  if (signUp) {
    return (
      <Alert tone="info">
        Continui con Google come <strong className="font-semibold break-all">{signUp.email}</strong>: non serve una password.{" "}
        <button
          type="button"
          onClick={() => {
            onDiscard?.();
            discardGoogleSignUp();
          }}
          className="min-h-11 font-medium underline underline-offset-4"
        >
          Usa invece email e password
        </button>
      </Alert>
    );
  }
  if (!clientId) return null;
  return (
    <>
      <LeaveForGoogle clientId={clientId} next={() => `${window.location.pathname}${window.location.search}`} draft={draft} />
      <OrDivider />
    </>
  );
}
