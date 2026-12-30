import type { Metadata } from "next";
import { CalendarioPage } from "@/features/calendario/calendario-page";

export const metadata: Metadata = { title: "Calendario" };

interface PageProps {
  /** `?squadra=<id>` opens the calendar on one team, as the team page links to it. */
  searchParams: Promise<{ squadra?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { squadra } = await searchParams;
  return <CalendarioPage initialTeamId={typeof squadra === "string" ? squadra : ""} />;
}
