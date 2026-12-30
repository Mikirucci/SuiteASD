import type { Metadata } from "next";
import { AuthHeading } from "@/features/auth/auth-frame";
import { GoogleReturn } from "@/features/auth/google-return";

export const metadata: Metadata = { title: "Accedi con Google", referrer: "no-referrer" };

export default function GoogleReturnPage() {
  return (
    <>
      <AuthHeading title="Accesso con Google" description="Controlliamo il tuo account." />
      <GoogleReturn />
    </>
  );
}
