"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { useAuth } from "@/features/auth/auth-provider";
import { LogoutButton } from "./logout-button";
import { PERSONAL_HOME_HREF } from "./nav-items";
import { describeRoles } from "./role-labels";

/** The profile lives in the area the person is in: its page has the menu they are using. */
function useProfileHref(): string {
  return usePathname().startsWith(PERSONAL_HOME_HREF) ? `${PERSONAL_HOME_HREF}/profilo` : "/account";
}

/** The avatar in the top bar of the phone: it opens the profile. */
export function ProfileLink() {
  const { me } = useAuth();
  const href = useProfileHref();
  if (!me) return null;
  return (
    <Link href={href} className="flex size-11 items-center justify-center rounded-full transition-colors duration-150 ease-soft hover:bg-ink-100">
      <Avatar name={`${me.user.firstName} ${me.user.lastName}`} size="sm" decorative />
      <span className="sr-only">Il mio profilo</span>
    </Link>
  );
}

export interface UserPanelProps {
  onNavigate?: () => void;
  /** Writes "Esci" next to the icon, where there is no hover to explain it (the menu of the phone). */
  labelled?: boolean;
}

/** Who is logged in, which society and role: the row opens the profile, the button next to it logs out. */
export function UserPanel({ onNavigate, labelled = false }: UserPanelProps) {
  const { me } = useAuth();
  const href = useProfileHref();
  if (!me) return null;
  const fullName = `${me.user.firstName} ${me.user.lastName}`;

  return (
    <div className="flex items-center gap-1">
      <Link
        href={href}
        onClick={onNavigate}
        className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-md px-2 transition-colors duration-150 ease-soft hover:bg-ink-100"
      >
        <Avatar name={fullName} size="sm" decorative />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-fg">{fullName}</span>
          <span className="block truncate text-xs text-fg-muted">
            {me.society?.name}, {describeRoles(me.roles)}
          </span>
          <span className="sr-only">Il mio profilo</span>
        </span>
      </Link>
      <LogoutButton iconOnly={!labelled} />
    </div>
  );
}
