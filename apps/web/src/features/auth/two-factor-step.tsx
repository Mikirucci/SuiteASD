"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, describeError } from "@/lib/api";
import { useResendTwoFactorCode } from "./two-factor-api";

const CODE = /^\d{6}$/;

/** What the person reads when the code is refused; null means the challenge is over and they must sign in again. */
function describeVerifyError(error: unknown): string | null {
  if (error instanceof ApiError) {
    if (error.code === "invalid_two_factor_code") return "Codice non corretto. Controlla l'ultima email e riprova.";
    if (error.code === "invalid_two_factor_challenge") return null;
  }
  return describeError(error);
}

const OVER_MESSAGE = "Il tempo per inserire il codice è finito. Accedi di nuovo.";

interface TwoFactorStepProps {
  challengeToken: string;
  /** Opens the session with the code; rejects with the API error. */
  onVerify: (code: string) => Promise<void>;
  /** The challenge expired or was cancelled: back to the start of the sign-in. */
  onRestart: (message: string) => void;
}

/**
 * The second step of a sign-in: the six digits sent by email. The password was already right; nothing is signed in
 * until the code is.
 */
export function TwoFactorStep({ challengeToken, onVerify, onRestart }: TwoFactorStepProps) {
  const resend = useResendTwoFactorCode();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = code.replace(/\s/g, "");
    if (!CODE.test(value)) {
      setError("Scrivi le 6 cifre che trovi nell'email.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onVerify(value);
    } catch (failure) {
      const message = describeVerifyError(failure);
      if (message === null) {
        onRestart(OVER_MESSAGE);
        return;
      }
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  function sendAgain() {
    setError(null);
    resend.mutate(challengeToken, {
      onSuccess: () => setCode(""),
      onError: (failure) => {
        if (failure instanceof ApiError && failure.code === "invalid_two_factor_challenge") onRestart(OVER_MESSAGE);
      },
    });
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate aria-label="Verifica in due passaggi" className="flex flex-col gap-5">
      <p className="text-base text-fg-muted">Ti abbiamo mandato un codice di 6 cifre via email. Vale 10 minuti.</p>
      <Input
        label="Codice ricevuto via email"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        controlClassName="text-center text-xl font-semibold tabular-nums tracking-[0.4em]"
        required
        value={code}
        onChange={(event) => setCode(event.target.value)}
        error={error ?? undefined}
      />
      <Button type="submit" size="lg" fullWidth loading={submitting}>
        Verifica
      </Button>
      <p role="status" className="text-center text-sm text-fg-muted">
        {resend.isSuccess ? "Ti abbiamo mandato un nuovo codice." : resend.error ? describeError(resend.error) : null}
      </p>
      <button
        type="button"
        onClick={sendAgain}
        disabled={resend.isPending}
        className="min-h-11 self-center rounded-md px-3 text-sm font-medium text-primary-fg underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
      >
        Non è arrivato? Invia un nuovo codice
      </button>
    </form>
  );
}
