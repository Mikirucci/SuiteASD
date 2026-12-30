import type { Metadata } from "next";
import { LegalRoute, type LegalRouteProps } from "@/features/legal/legal-route";

export const metadata: Metadata = { title: "Accordo di trattamento dei dati" };

export default function Page({ searchParams }: LegalRouteProps) {
  return <LegalRoute slug="accordo-trattamento" searchParams={searchParams} />;
}
