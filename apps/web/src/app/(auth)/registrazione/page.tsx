import type { Metadata } from "next";
import { AuthHeading } from "@/features/auth/auth-frame";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = { title: "Registrati" };

export default function RegisterPage() {
  return (
    <>
      <AuthHeading title="Registrati" description="Registra la tua società, oppure entra in quella che ti ha invitato." />
      <RegisterForm />
    </>
  );
}
