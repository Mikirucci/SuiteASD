"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { ApiError, describeError } from "@/lib/api";
import { useAuth } from "./auth-provider";
import { googleErrorMessage } from "./google-errors";
import { GOOGLE_RETURN_PATH, keepGoogleSignUp, readGoogleReturn } from "./google-sign-in";

const FAILED_MESSAGE = "Accesso con Google non riuscito. Riprova.";
const CANCELLED_MESSAGE = "Hai annullato l'accesso con Google.";

interface Failure {
  message: string;
  /** Where the person can try again. */
  back: { href: string; label: string };
}

const NOT_AUTHORITATIVE = new ApiError(401, { type: "about:blank", title: "", status: 401, code: "google_email_not_authoritative" });
const TO_LOGIN = { href: "/login", label: "Torna all'accesso" };

/**
 * Where Google sends the person back. The token is taken out of the address at once. When signing in, the destination
 * asked before leaving becomes `next`, which the guest guard follows as soon as the session is open; when signing up,
 * the answer is kept for the form that asked and the person goes back to it.
 */
export function GoogleReturn() {
  const { loginWithGoogle } = useAuth();
  const router = useRouter();
  const [failure, setFailure] = useState<Failure | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const answer = readGoogleReturn(window.location.hash);
    const signingUp = answer.status !== "invalid" && answer.draft !== undefined;
    const next = answer.status === "token" && !signingUp ? `?next=${encodeURIComponent(answer.next)}` : "";
    window.history.replaceState(null, "", `${GOOGLE_RETURN_PATH}${next}`);
    const back = answer.status !== "invalid" && answer.draft ? { href: answer.next, label: "Torna al modulo" } : TO_LOGIN;
    // Set from a promise: an effect must not set state while it runs
    const finish = async () => {
      if (answer.status !== "token") throw new Error(answer.status);
      if (!answer.draft) return loginWithGoogle({ idToken: answer.idToken, nonce: answer.nonce });
      if (!keepGoogleSignUp(answer.idToken, answer.nonce, answer.next, answer.draft)) {
        setFailure({ message: googleErrorMessage(NOT_AUTHORITATIVE) ?? FAILED_MESSAGE, back });
        return;
      }
      router.replace(answer.next);
    };
    finish().catch((error: unknown) => {
      if (answer.status === "token") setFailure({ message: googleErrorMessage(error) ?? describeError(error), back });
      else setFailure({ message: answer.status === "cancelled" ? CANCELLED_MESSAGE : FAILED_MESSAGE, back });
    });
  }, [loginWithGoogle, router]);

  if (!failure) {
    return (
      <p role="status" className="text-base text-fg-muted">
        Accesso in corso…
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <Alert tone="danger">{failure.message}</Alert>
      <Link
        href={failure.back.href}
        className="inline-flex min-h-11 items-center self-start rounded-sm text-sm font-medium text-primary-fg underline-offset-4 hover:underline"
      >
        {failure.back.label}
      </Link>
    </div>
  );
}
