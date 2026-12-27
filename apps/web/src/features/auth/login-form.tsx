"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "./auth-provider";
import { GoogleSignInButton } from "./google-sign-in-button";
import {
  describeLoginError,
  PASSWORD_UPDATED_MESSAGE,
  PASSWORD_UPDATED_VALUE,
  SESSION_EXPIRED_MESSAGE,
  SESSION_EXPIRED_PARAM,
  SESSION_EXPIRED_VALUE,
} from "./login-errors";
import { PasswordInput } from "./password-input";
import { TwoFactorStep } from "./two-factor-step";
import type { TwoFactorChallenge } from "@/lib/api";
import { loginSchema, type LoginValues } from "./schemas";

export function LoginForm() {
  const { login, verifyTwoFactor } = useAuth();
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null);
  const reason = useSearchParams().get(SESSION_EXPIRED_PARAM);
  const sessionExpired = reason === SESSION_EXPIRED_VALUE;
  const passwordUpdated = reason === PASSWORD_UPDATED_VALUE;
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      setChallenge(await login({ email: values.email.trim(), password: values.password }));
    } catch (error) {
      setFormError(describeLoginError(error));
    }
  });

  if (challenge) {
    return (
      <TwoFactorStep
        challengeToken={challenge.challengeToken}
        onVerify={async (code) => {
          await verifyTwoFactor({ challengeToken: challenge.challengeToken, code });
        }}
        onRestart={(message) => {
          setChallenge(null);
          setFormError(message);
        }}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {sessionExpired ? <Alert tone="info">{SESSION_EXPIRED_MESSAGE}</Alert> : null}
      {passwordUpdated ? <Alert tone="success">{PASSWORD_UPDATED_MESSAGE}</Alert> : null}
      {formError ? <Alert tone="danger">{formError}</Alert> : null}
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordInput
        label="Password"
        autoComplete="current-password"
        required
        error={errors.password?.message}
        {...register("password")}
      />
      <Link
        href="/password/dimenticata"
        className="-mt-3 inline-flex min-h-11 items-center self-start rounded-sm text-sm font-medium text-primary-fg underline-offset-4 hover:underline"
      >
        Password dimenticata?
      </Link>
      <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
        Accedi
      </Button>
      <GoogleSignInButton />
      <p className="text-center text-sm text-fg-muted">
        Non hai ancora una società?{" "}
        <Link href="/registrazione" className="font-medium text-primary-fg underline-offset-4 hover:underline">
          Registrala
        </Link>
      </p>
    </form>
  );
}
