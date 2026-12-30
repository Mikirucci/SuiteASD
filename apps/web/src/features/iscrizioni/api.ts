"use client";

import { useQueryClient } from "@tanstack/react-query";
import { api, useApiMutation, useApiQuery, type GoogleCredential, type SessionResponse, type SignInResult } from "@/lib/api";

export type JoinLinkStatus = "ACTIVE" | "EXPIRED" | "REVOKED" | "EXHAUSTED";

/** Enrolment link, as the administration sees it. Source of truth: the backend OpenAPI contract (docs/api/openapi.yaml in the SuiteASD-backend repository). */
export interface JoinLink {
  id: string;
  code: string;
  /** The link to share: it opens the enrolment page. */
  url: string;
  label: string | null;
  team: { id: string; name: string; category: string | null } | null;
  expiresAt: string | null;
  maxUses: number | null;
  uses: number;
  status: JoinLinkStatus;
  createdAt: string;
}

export interface CreateJoinLinkBody {
  teamId?: string;
  label?: string;
  /** ISO date-time. */
  expiresAt?: string;
  maxUses?: number;
}

const JOIN_LINKS_KEY = ["join-links"] as const;

export function useJoinLinks(enabled: boolean) {
  return useApiQuery<{ data: JoinLink[] }>(JOIN_LINKS_KEY, "/join-links", { query: { limit: 100 }, enabled });
}

export function useCreateJoinLink() {
  const queryClient = useQueryClient();
  return useApiMutation((body: CreateJoinLinkBody, client) => client.post<JoinLink>("/join-links", body), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: JOIN_LINKS_KEY }),
  });
}

export function useRevokeJoinLink() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string, client) => client.delete<void>(`/join-links/${id}`), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: JOIN_LINKS_KEY }),
  });
}

// ---- Public: the person who opens a link --------------------------------------------------------------------------

export interface JoinInfo {
  society: { name: string };
  team: { name: string; category: string | null } | null;
}

export function useJoinInfo(code: string) {
  return useApiQuery<JoinInfo>(["join-info", code], `/join/${code}`, { retry: false });
}

export interface EnrolBody {
  /** Instead of the account password. */
  google?: GoogleCredential;
  kind: "ATLETA" | "GENITORE";
  account: { email: string; password?: string; firstName: string; lastName: string; phone?: string };
  athlete: {
    firstName?: string;
    lastName?: string;
    birthDate: string;
    gender?: "FEMALE" | "MALE";
    fiscalCode?: string;
    fieldRole?: string;
  };
  relation: "PADRE" | "MADRE" | "TUTORE" | "ALTRO";
  /** Version of the privacy notice of the society the person saw. */
  privacyVersion: string;
  /** The parent declares to hold parental responsibility (or guardianship): needed when a guardian enrols a child. */
  guardianDeclaration?: true;
  /** The optional consent to the health data of the medical certificate. */
  healthDataConsent?: true;
}

/** An existing account with two-step verification gets a challenge: the enrolment is done, the code opens the session. */
export function enrol(code: string, body: EnrolBody): Promise<SignInResult> {
  return api.post<SignInResult>(`/join/${code}`, body, { auth: false });
}

export interface SocietyLinkBody {
  code: string;
  kind: EnrolBody["kind"];
  athlete: EnrolBody["athlete"];
  phone?: string;
  relation: EnrolBody["relation"];
  privacyVersion: string;
  guardianDeclaration?: true;
  /** The optional consent to the health data of the medical certificate. */
  healthDataConsent?: true;
}

/** Brings the signed-in personal account into the society of the code: the answer is a new session inside it. */
export function linkToSociety(body: SocietyLinkBody): Promise<SessionResponse> {
  return api.post<SessionResponse>("/me/society-link", body);
}
