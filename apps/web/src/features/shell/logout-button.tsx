"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { Button, IconButton } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";

/** Ends the session. The target is 44px high (WCAG 2.5.5, thumbs on a phone). */
export function LogoutButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const { logout } = useAuth();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    await logout();
  }

  if (iconOnly) return <IconButton aria-label="Esci" icon={<LogOut />} loading={pending} onClick={handleLogout} className="shrink-0" />;
  return (
    <Button variant="secondary" loading={pending} leftIcon={<LogOut />} onClick={handleLogout}>
      Esci
    </Button>
  );
}
