"use client";

import { BadgeCheck, MailWarning } from "lucide-react";
import { Chip, InfoRow, InfoRows, SettingsSection } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { PasswordForm } from "@/features/personale/password-form";
import { LogoutButton } from "@/features/shell/logout-button";
import { describeRoles } from "@/features/shell/role-labels";
import { DataExport } from "./data-export";
import { SessionsPanel } from "./sessions-panel";
import { TwoFactorSection } from "./two-factor-section";

/** The sign-in account of the person: who they are here and the way out, the password, the devices, a copy of their data. */
export function AccountCard() {
  const { me } = useAuth();
  if (!me) return null;
  return (
    <>
      <SettingsSection title="Il tuo account" description="Con cui entri in SuiteASD.">
        <InfoRows className="-mx-4 -mt-3 border-b border-line sm:-mx-5 sm:px-1">
          <InfoRow label="Nome">{`${me.user.firstName} ${me.user.lastName}`}</InfoRow>
          <InfoRow label="Email di accesso">
            <span className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span className="break-all">{me.user.email}</span>
              {me.user.emailVerified ? (
                <Chip tone="success" icon={<BadgeCheck />}>
                  Verificata
                </Chip>
              ) : (
                <Chip tone="warning" icon={<MailWarning />}>
                  Da verificare
                </Chip>
              )}
            </span>
          </InfoRow>
          <InfoRow label="Società">{me.society?.name}</InfoRow>
          <InfoRow label="Ruolo">{describeRoles(me.roles)}</InfoRow>
        </InfoRows>
        <div>
          <LogoutButton />
        </div>
      </SettingsSection>
      <PasswordForm />
      <TwoFactorSection />
      <SessionsPanel />
      <DataExport />
    </>
  );
}
