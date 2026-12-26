import type { Metadata } from "next";
import { LegalRoute, type LegalRouteProps } from "@/features/legal/legal-route";

export const metadata: Metadata = { title: "Privacy del gestore" };

export default function Page({ searchParams }: LegalRouteProps) {
  return <LegalRoute slug="privacy-gestore" searchParams={searchParams} />;
}
