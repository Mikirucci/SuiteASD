"use client";

import { useQueryClient } from "@tanstack/react-query";
import { api, useApiMutation, useApiQuery, type Role, type GoogleCredential, type SessionResponse, type SignInResult } from "@/lib/api";
import { useCursorQuery } from "@/lib/use-cursor-query";
import type { CreateInvitationBody, CreatedInvitation, Invitation } from "./invitation-format";

const INVITATIONS_KEY = ["invitations"] as const;
const PAGE_SIZE = 25;

/** Pending invitations: the API lists only the ones that are neither accepted, revoked nor expired. */
export function usePendingInvitations(enabled: boolean) {
  return useCursorQuery<Invitation>(INVITATIONS_KEY, "/invitations", { limit: PAGE_SIZE }, { enabled });
}

export function useCreateInvitation() {
  const queryClient = useQueryClient();
  return useApiMutation((body: CreateInvitationBody, client) => client.post<CreatedInvitation>("/invitations", body), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: INVITATIONS_KEY }),
  });
}

/** A new link for the same invitation (same role, seven new days): the old link stops working at once. */
export function useResendInvitation() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string, client) => client.post<CreatedInvitation>(`/invitations/${id}/resend`), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: INVITATIONS_KEY }),
  });
}

export function useRevokeInvitation() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string, client) => client.delete<void>(`/invitations/${id}`), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: INVITATIONS_KEY }),
  });
}

// ---- Public: the person who opens the link ------------------------------------------------------------------------

/** What the link is for. Source of truth: the backend (`invitationInfoSchema`). */
export interface InvitationInfo {
  society: { name: string };
  role: Role;
  /** The invited email with most of it hidden, e.g. "m***@example.test"; null when the link names nobody. */
  maskedEmail: string | null;
}

export function useInvitationInfo(token: string) {
  return useApiQuery<InvitationInfo>(["invitation-info", token], `/invitations/${encodeURIComponent(token)}`, { retry: false });
}

export interface AcceptInvitationBody {
  token: string;
  /** Not sent with `google`. */
  password?: string;
  google?: GoogleCredential;
  /** Version of the privacy notice of the society the person saw. */
  privacyVersion: string;
  /** Needed only when the invited email has no account yet. */
  firstName?: string;
  lastName?: string;
  /** Needed when the link names nobody: the account is made with this email. */
  email?: string;
}

/** An existing account with the verification in two steps on gets the challenge instead of the session. */
export function acceptInvitation(body: AcceptInvitationBody): Promise<SignInResult> {
  return api.post<SignInResult>("/invitations/accept", body, { auth: false });
}

/** Brings the signed-in personal account into the society of the invitation: the answer is a new session inside it. */
export function linkWithInvitation(body: { token: string; privacyVersion: string }): Promise<SessionResponse> {
  return api.post<SessionResponse>("/me/society-link/invitation", body);
}
