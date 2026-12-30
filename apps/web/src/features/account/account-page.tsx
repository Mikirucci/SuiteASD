"use client";

import { SectionHeading } from "@/components/ui";
import { usePermission } from "@/hooks/use-permission";
import { AccountCard } from "./account-card";
import { MyProfileSection } from "./my-profile-form";
import { QualificationsSection } from "./qualifications-section";

/**
 * The account page of the administration: the personal data, the qualifications of whoever works for the society and
 * the sign-in account. Each person sees and changes their own, and nothing of anybody else's.
 */
export function AccountPage() {
  const professional = usePermission("profile:professional");
  return (
    <div className="flex flex-col gap-10">
      <SectionHeading
        as="h1"
        title="Il mio profilo"
        description="I tuoi recapiti, il tuo accesso e i tuoi dati."
      />
      <MyProfileSection />
      {professional ? <QualificationsSection /> : null}
      <AccountCard />
    </div>
  );
}
