"use client";

import { Switch } from "@/components/ui";
import { usePermission } from "@/hooks/use-permission";
import { ApiError, describeError } from "@/lib/api";
import { useOwnAccess, useSetOwnAccess } from "./api";

function messageOf(error: unknown): string {
  if (error instanceof ApiError && error.code === "own_access_age") return "Il permesso vale solo tra i 14 e i 17 anni.";
  return describeError(error);
}

/** The parent lets a child between 14 and 17 have their own sign-in, or takes it back. Nothing to show at other ages. */
export function OwnAccessSwitch({ memberId, childName }: { memberId: string; childName: string }) {
  const allowed = usePermission("ownAccess:manage");
  const access = useOwnAccess(memberId, allowed);
  const change = useSetOwnAccess(memberId);
  if (!allowed || !access.data?.eligible) return null;
  return (
    <Switch
      label={`${childName} può avere un proprio accesso`}
      hint="Se lo togli, il suo account viene scollegato subito dalla scheda."
      checked={change.isPending ? change.variables : access.data.allowed}
      disabled={change.isPending}
      onChange={(event) => change.mutate(event.target.checked)}
      error={change.error ? messageOf(change.error) : undefined}
    />
  );
}
