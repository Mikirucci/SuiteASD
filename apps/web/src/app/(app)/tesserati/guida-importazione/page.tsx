import type { Metadata } from "next";
import { ImportGuidePage } from "@/features/tesserati/import-guide-page";

export const metadata: Metadata = { title: "Guida all'importazione" };

export default function ImportGuideRoutePage() {
  return <ImportGuidePage />;
}
