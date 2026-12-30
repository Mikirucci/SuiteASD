"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { LegalSlug } from "@/config/legal-links";
import { ApiError, useApiMutation, useApiQuery } from "@/lib/api";
import { useCursorQuery } from "@/lib/use-cursor-query";

/** What a person does with a page: accept it, confirm to have read it, or nothing. Source of truth: docs/CONTRATTO-LEGALE.md of the backend. */
export type LegalRequirement = "ACCEPT" | "ACKNOWLEDGE" | "NONE";

export interface LegalPageSummary {
  slug: LegalSlug;
  title: string;
  version: string;
  /** Day the version came into force ("YYYY-MM-DD"). */
  publishedOn: string;
  requirement: LegalRequirement;
}

export interface LegalPage extends LegalPageSummary {
  /** False for an older version, kept to be read. */
  current: boolean;
  /** Markdown, with the data of the operator and of the society already filled in. */
  body: string;
}

export interface LegalVersion {
  version: string;
  publishedOn: string;
  current: boolean;
}

/** Whose data fill the text for somebody who is not signed in: the society of an enrolment link or of an invitation. */
export interface LegalContext {
  join?: string;
  invitation?: string;
}

const LEGAL_PAGES_KEY = ["legal-pages"] as const;
const PENDING_KEY = ["legal-pending"] as const;
const ACCEPTANCES_KEY = ["legal-acceptances"] as const;
const PAGE_SIZE = 25;

export function useLegalPages() {
  return useApiQuery<LegalPageSummary[]>(LEGAL_PAGES_KEY, "/legal/pages");
}

export function useLegalPage(slug: LegalSlug, options: LegalContext & { version?: string } = {}) {
  const { join, invitation, version } = options;
  const query = { join, invitation, version };
  return useApiQuery<LegalPage>([...LEGAL_PAGES_KEY, slug, query], `/legal/pages/${slug}`, { query });
}

export function useLegalVersions(slug: LegalSlug) {
  return useApiQuery<LegalVersion[]>([...LEGAL_PAGES_KEY, slug, "versions"], `/legal/pages/${slug}/versions`);
}

/** The versions to send back are the ones on screen: read them again when the server says they are old. */
export function useReloadLegalPages() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: LEGAL_PAGES_KEY });
}

export function versionOf(pages: readonly LegalPageSummary[] | undefined, slug: LegalSlug): string | null {
  return pages?.find((page) => page.slug === slug)?.version ?? null;
}

export const OUTDATED_MESSAGE = "Nel frattempo è uscita una versione nuova dei testi: rileggili e conferma di nuovo. Non è stato salvato nulla.";
export const TEXTS_UNAVAILABLE_MESSAGE = "Non riusciamo a caricare i testi da confermare. Controlla la connessione e riprova.";

export function isOutdated(error: unknown): boolean {
  return error instanceof ApiError && error.code === "legal_version_outdated";
}

// ---- After the sign-in: what a new version asks to accept again -----------------------------------------------------

export interface PendingDocument {
  slug: LegalSlug;
  title: string;
  version: string;
  requirement: LegalRequirement;
}

export interface AcceptBody {
  documents: Array<{ slug: LegalSlug; version: string }>;
  specificClausesApproved: boolean;
}

export function usePendingDocuments(enabled: boolean) {
  return useApiQuery<PendingDocument[]>(PENDING_KEY, "/legal/acceptances/pending", { enabled });
}

export function useReloadPending() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: PENDING_KEY });
}

export function useAcceptDocuments() {
  const queryClient = useQueryClient();
  return useApiMutation((body: AcceptBody, client) => client.post<Acceptance[]>("/legal/acceptances", body), {
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: PENDING_KEY }),
        queryClient.invalidateQueries({ queryKey: ACCEPTANCES_KEY }),
      ]),
  });
}

// ---- The register of the society ------------------------------------------------------------------------------------

export type AcceptanceKind = "CONTRACT_ACCEPTED" | "READ_ACKNOWLEDGED" | "GUARDIAN_DECLARATION" | "OWN_ACCESS_PERMISSION";

export interface Acceptance {
  id: string;
  userId: string;
  userName: string | null;
  kind: AcceptanceKind;
  documentSlug: LegalSlug | null;
  documentVersion: string | null;
  onBehalfOfMemberId: string | null;
  specificClauses: boolean;
  ipAddress: string | null;
  acceptedAt: string;
  revokedAt: string | null;
}

export function useAcceptanceRegister(enabled: boolean) {
  return useCursorQuery<Acceptance>(ACCEPTANCES_KEY, "/legal/acceptances", { limit: PAGE_SIZE }, { enabled });
}
