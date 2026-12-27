"use client";

import { useApiMutation } from "@/lib/api";

/** A new code for a sign-in still waiting; the one sent before stops working. */
export function useResendTwoFactorCode() {
  return useApiMutation((challengeToken: string, client) => client.post<void>("/auth/2fa/resend", { challengeToken }, { auth: false }));
}
