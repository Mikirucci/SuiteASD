import type { Metadata } from "next";
import { LegalRoute, type LegalRouteProps } from "@/features/legal/legal-route";

export const metadata: Metadata = { title: "Termini di servizio" };

export default function Page({ searchParams }: LegalRouteProps) {
  return <LegalRoute slug="termini" searchParams={searchParams} />;
}
