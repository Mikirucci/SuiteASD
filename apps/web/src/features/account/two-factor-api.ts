"use client";

import { useApiMutation } from "@/lib/api";

export interface SentCode {
  /** Sent back with the code of the email. */
  challengeToken: string;
  expiresAt: string;
}

export interface TwoFactorAnswer {
  challengeToken: string;
  code: string;
}

export interface DisableTwoFactorBody extends TwoFactorAnswer {
  password: string;
}

/** Emails the code that confirms turning the second step on or off. */
export function useSendTwoFactorCode() {
  return useApiMutation((_: void, client) => client.post<SentCode>("/auth/2fa/code"));
}

/** From now on the sign-in asks for a code sent by email. */
export function useEnableTwoFactor() {
  return useApiMutation((body: TwoFactorAnswer, client) => client.post<void>("/auth/2fa/enable", body));
}

export function useDisableTwoFactor() {
  return useApiMutation((body: DisableTwoFactorBody, client) => client.post<void>("/auth/2fa/disable", body));
}
