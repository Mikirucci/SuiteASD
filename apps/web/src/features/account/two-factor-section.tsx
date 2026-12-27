"use client";

import { Mail, ShieldCheck, ShieldOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Alert, Button, Chip, Dialog, DialogClose, DialogContent, Input, SettingsSection, useToast } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { PasswordInput } from "@/features/auth/password-input";
import { ApiError, describeError } from "@/lib/api";
import { formatInstantDay } from "@/lib/format";
import { useDisableTwoFactor, useEnableTwoFactor, useSendTwoFactorCode } from "./two-factor-api";

const CODE = /^\d{6}$/;

function describeCodeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "invalid_two_factor_code") return "Codice non corretto o scaduto. Controlla l'ultima email o chiedine uno nuovo.";
    if (error.code === "invalid_current_password") return "La password non è corretta.";
  }
  return describeError(error);
}

function CodeInput({ value, onChange, error }: { value: string; onChange: (value: string) => void; error: string | null }) {
  return (
    <Input
      label="Codice ricevuto via email"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      required
      value={value}
      onChange={(event) => onChange(event.target.value.trim())}
      error={error ?? undefined}
    />
  );
}

/** Sends the code to the account's email, and sends another one when asked. */
function SendCodeButton({ send, email }: { send: ReturnType<typeof useSendTwoFactorCode>; email: string }) {
  return (
    <div className="flex flex-col gap-2">
      {send.error ? <Alert tone="danger">{describeError(send.error)}</Alert> : null}
      <p role="status" className="text-sm text-fg-muted">
        {send.data ? `Abbiamo mandato un codice a ${email}. Vale 10 minuti.` : `Ti mandiamo un codice a ${email}.`}
      </p>
      <Button
        type="button"
        variant={send.data ? "secondary" : "primary"}
        loading={send.isPending}
        leftIcon={<Mail />}
        onClick={() => send.mutate()}
      >
        {send.data ? "Invia un nuovo codice" : "Invia il codice"}
      </Button>
    </div>
  );
}

/** Ask for the code by email, then confirm with it. */
function EnableDialog({ email, onClose }: { email: string; onClose: () => void }) {
  const { refresh } = useAuth();
  const { toast } = useToast();
  const send = useSendTwoFactorCode();
  const enable = useEnableTwoFactor();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!send.data || !CODE.test(code)) {
      setError("Scrivi le 6 cifre che trovi nell'email.");
      return;
    }
    setError(null);
    enable.mutate(
      { challengeToken: send.data.challengeToken, code },
      {
        onSuccess: () => {
          void refresh();
          toast({ title: "Verifica in due passaggi attivata", tone: "success" });
          onClose();
        },
        onError: (failure) => setError(describeCodeError(failure)),
      },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title="Attiva la verifica in due passaggi"
        description="Dopo la password ti chiederemo un codice che ti mandiamo via email."
        footer={
          <DialogClose asChild>
            <Button variant="secondary">Annulla</Button>
          </DialogClose>
        }
      >
        <div className="flex flex-col gap-4">
          <SendCodeButton send={send} email={email} />
          {send.data ? (
            <form onSubmit={submit} noValidate aria-label="Conferma il codice" className="flex flex-col gap-4">
              <CodeInput value={code} onChange={setCode} error={error} />
              <Button type="submit" loading={enable.isPending} leftIcon={<ShieldCheck />}>
                Conferma e attiva
              </Button>
            </form>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Turns the second step off: the password and a code, so a stolen session cannot do it. */
function DisableDialog({ email, required, onClose }: { email: string; required: boolean; onClose: () => void }) {
  const { refresh } = useAuth();
  const { toast } = useToast();
  const send = useSendTwoFactorCode();
  const disable = useDisableTwoFactor();
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!send.data || !password || !CODE.test(code)) {
      setError("Servono la password e le 6 cifre dell'email.");
      return;
    }
    setError(null);
    disable.mutate(
      { password, challengeToken: send.data.challengeToken, code },
      {
        onSuccess: () => {
          void refresh();
          toast({ title: "Verifica in due passaggi disattivata", tone: "success" });
          onClose();
        },
        onError: (failure) => setError(describeCodeError(failure)),
      },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title="Disattivare la verifica in due passaggi?"
        description="Per entrare basterà di nuovo la password."
        scrollable
        footer={
          <DialogClose asChild>
            <Button variant="secondary">Annulla</Button>
          </DialogClose>
        }
      >
        <div className="flex flex-col gap-4">
          {required ? (
            <Alert tone="danger">Con il tuo ruolo è obbligatoria: senza, non potrai gestire inviti, account e dati della società.</Alert>
          ) : null}
          <SendCodeButton send={send} email={email} />
          {send.data ? (
            <form onSubmit={submit} noValidate aria-label="Disattiva la verifica" className="flex flex-col gap-4">
              {error ? <Alert tone="danger">{error}</Alert> : null}
              <PasswordInput label="Password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
              <CodeInput value={code} onChange={setCode} error={null} />
              <Button type="submit" variant="danger" loading={disable.isPending} leftIcon={<ShieldOff />}>
                Disattiva
              </Button>
            </form>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

type OpenDialog = "enable" | "disable" | null;

/**
 * The second step of the sign-in: a code sent by email after the password. Required for the administration
 * (administrator, secretary), offered to everybody else.
 */
export function TwoFactorSection() {
  const { me } = useAuth();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  if (!me) return null;
  const { email, twoFactorEnabled: enabled, twoFactorRequired: required, twoFactorGraceEndsAt: graceEndsAt } = me.user;
  const close = () => setDialog(null);
  return (
    <SettingsSection
      title="Verifica in due passaggi"
      action={enabled ? <Chip tone="success">Attiva</Chip> : <Chip tone={required ? "warning" : "neutral"}>Non attiva</Chip>}
    >
      <p className="text-sm text-fg-muted">
        {enabled
          ? "Dopo la password ti mandiamo un codice via email: chi ruba la password da sola non entra."
          : required
            ? `Con il tuo ruolo è obbligatoria${graceEndsAt ? `: attivala entro il ${formatInstantDay(graceEndsAt)}` : ""}. Senza, non potrai gestire inviti, account e dati della società.`
            : "Dopo la password ti chiederemo un codice mandato via email: chi ruba la password da sola non entra."}
      </p>
      <div className="flex flex-wrap gap-2">
        {enabled ? (
          <Button variant="secondary" size="sm" leftIcon={<ShieldOff />} onClick={() => setDialog("disable")}>
            Disattiva
          </Button>
        ) : (
          <Button variant={required ? "primary" : "secondary"} size="sm" leftIcon={<ShieldCheck />} onClick={() => setDialog("enable")}>
            Attiva
          </Button>
        )}
      </div>
      {dialog === "enable" ? <EnableDialog email={email} onClose={close} /> : null}
      {dialog === "disable" ? <DisableDialog email={email} required={required} onClose={close} /> : null}
    </SettingsSection>
  );
}
