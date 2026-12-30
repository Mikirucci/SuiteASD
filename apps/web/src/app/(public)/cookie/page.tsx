import type { Metadata } from "next";
import { LegalRoute, type LegalRouteProps } from "@/features/legal/legal-route";

export const metadata: Metadata = { title: "Cookie e archiviazione nel browser" };

export default function Page({ searchParams }: LegalRouteProps) {
  return <LegalRoute slug="cookie" searchParams={searchParams} />;
}
