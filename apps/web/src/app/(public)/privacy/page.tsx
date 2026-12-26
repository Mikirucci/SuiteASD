import type { Metadata } from "next";
import { LegalRoute, type LegalRouteProps } from "@/features/legal/legal-route";

export const metadata: Metadata = { title: "Informativa privacy" };

export default function Page({ searchParams }: LegalRouteProps) {
  return <LegalRoute slug="privacy" searchParams={searchParams} />;
}
