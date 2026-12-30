"use client";

import { Menu, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { SiteFooter } from "@/components/ui/site-footer";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { useUnreadCount } from "@/hooks/use-unread-count";
import { cn } from "@/lib/cn";
import { useAuth } from "@/features/auth/auth-provider";
import { EmailVerificationBanner } from "@/features/auth/email-verification-banner";
import { TwoFactorBanner } from "@/features/auth/two-factor-banner";
import { PendingLegalBanner } from "@/features/legal/pending-banner";
import { NavBadge } from "./nav-badge";
import { ADMIN_NAVIGATION, filterItems, isActivePath, isNavGroup, visibleEntries, type NavEntry, type NavItem, type ShellNavigation } from "./nav-items";
import { NavTree, type NavCounts } from "./nav-tree";
import { ProfileLink, UserPanel } from "./user-panel";

/** A link to the other area of the app, for people who belong to both (an administrator who is also a parent). */
export interface AreaLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

function BottomBarLink({ item, pathname, counts }: { item: NavItem; pathname: string; counts: NavCounts }) {
  const active = isActivePath(pathname, item.href, item.exact);
  const count = counts[item.id] ?? 0;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150 ease-soft",
        active ? "text-primary-fg" : "text-fg-muted hover:text-fg",
      )}
    >
      <item.icon aria-hidden="true" className="size-5" />
      {item.label}{" "}
      <NavBadge count={count} className="absolute left-1/2 top-2.5 ml-1.5 ring-2 ring-surface" />
    </Link>
  );
}

/** The notifications in the top bar of the phone, one tap away from every page. */
function BellLink({ item, count }: { item: NavItem; count: number }) {
  return (
    <Link href={item.href} className="relative flex size-11 items-center justify-center rounded-full text-fg-muted transition-colors duration-150 ease-soft hover:bg-ink-100 hover:text-fg">
      <item.icon aria-hidden="true" className="size-5" />
      <span className="sr-only">{item.label}</span>{" "}
      <NavBadge count={count} className="absolute left-1/2 top-0.5 ring-2 ring-surface" />
    </Link>
  );
}

function OtherArea({ link, onNavigate }: { link: AreaLink; onNavigate?: () => void }) {
  return (
    <Link
      href={link.href}
      onClick={onNavigate}
      className="mt-2 flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-fg-muted transition-colors duration-150 ease-soft hover:bg-ink-100 hover:text-fg"
    >
      <link.icon aria-hidden="true" className="size-5 shrink-0" />
      {link.label}
    </Link>
  );
}

function MobileMenu({
  pathname,
  counts,
  entries,
  areaLink,
}: {
  pathname: string;
  counts: NavCounts;
  entries: readonly NavEntry[];
  areaLink?: AreaLink;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-fg-muted transition-colors hover:text-fg">
        <Menu aria-hidden="true" className="size-5" />
        Menu
      </DrawerTrigger>
      <DrawerContent side="bottom" title="Menu">
        <nav aria-label="Tutte le sezioni" className="flex flex-col gap-1">
          <NavTree entries={entries} pathname={pathname} counts={counts} onNavigate={close} />
          {areaLink ? <OtherArea link={areaLink} onNavigate={close} /> : null}
        </nav>
        <div className="mt-4 border-t border-line pt-4">
          <UserPanel onNavigate={close} labelled />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/** Frame of an area of the app: sidebar from `lg` up, top bar + bottom navigation below. */
export function AppShell({
  children,
  navigation = ADMIN_NAVIGATION,
  areaLink,
}: {
  children: ReactNode;
  navigation?: ShellNavigation;
  areaLink?: AreaLink;
}) {
  const pathname = usePathname();
  const { status, me } = useAuth();
  // Not signed in (or still checking): no request, no badge
  const unread = useUnreadCount({ enabled: status === "authenticated" });
  const counts: NavCounts = { notifiche: unread.data?.count ?? 0 };
  // The permissions come with the profile already loaded: no extra request to decide what to show
  const permissions = me?.permissions;
  const entries = useMemo(() => visibleEntries(navigation.entries, permissions ?? []), [navigation.entries, permissions]);
  const bottomBar = useMemo(() => filterItems(navigation.bottomBar, permissions ?? []), [navigation.bottomBar, permissions]);
  const notifications = entries.flatMap((entry) => (isNavGroup(entry) ? entry.items : [entry])).find((item) => item.id === "notifiche");
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-toast focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:shadow-raised"
      >
        Vai al contenuto
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line p-4 lg:flex">
        <Link href={navigation.homeHref} aria-label="SuiteASD, vai alla home" className="self-start rounded-md px-2 pt-2">
          <Logo size={32} />
        </Link>
        <nav aria-label="Sezioni" className="flex flex-1 flex-col gap-1 overflow-y-auto">
          <NavTree entries={entries} pathname={pathname} counts={counts} />
          {areaLink ? <OtherArea link={areaLink} /> : null}
        </nav>
        <UserPanel />
      </aside>

      <div className="min-w-0">
        <header className="glass sticky top-0 z-sticky flex h-14 items-center justify-between gap-4 border-b border-line pl-5 pr-3 lg:hidden">
          <Link href={navigation.homeHref} aria-label="SuiteASD, vai alla home" className="rounded-md">
            <Logo size={28} />
          </Link>
          <div className="flex items-center">
            {notifications ? <BellLink item={notifications} count={counts.notifiche ?? 0} /> : null}
            <ProfileLink />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl px-5 pb-10 pt-6 outline-none sm:px-8 lg:px-12 lg:pt-12">
          <EmailVerificationBanner />
          <TwoFactorBanner />
          <PendingLegalBanner />
          {children}
        </main>
        <SiteFooter className="mx-auto w-full max-w-5xl px-5 pb-28 sm:px-8 lg:px-12 lg:pb-10" />
      </div>

      <nav
        aria-label="Navigazione principale"
        className="fixed inset-x-0 bottom-0 z-sticky grid auto-cols-fr grid-flow-col glass border-t border-line pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {bottomBar.map((item) => (
          <BottomBarLink key={item.id} item={item} pathname={pathname} counts={counts} />
        ))}
        <MobileMenu pathname={pathname} counts={counts} entries={entries} areaLink={areaLink} />
      </nav>
    </div>
  );
}
