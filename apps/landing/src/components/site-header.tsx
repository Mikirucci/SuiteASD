"use client";

import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import { APP_LINKS, CTA_LABEL } from "@/content/site";
import { NAV_MENUS, type NavMenu } from "@/content/nav";
import { cn } from "@/lib/cn";
import { MobileMenu } from "./mobile-menu";
import { buttonClasses } from "./ui/button-styles";
import { Container } from "./ui/container";
import { Logo } from "./ui/logo";
import { TopicIcon } from "./ui/topic-icon";

const CLOSE_DELAY_MS = 180;

function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const linkClasses = "inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors duration-200 ease-soft";

/** The open panel of a menu: every page and topic of the site that belongs to it, one click away. */
function MenuPanel({
  menu,
  panelId,
  hidden,
  pathname,
  onNavigate,
}: {
  menu: NavMenu;
  panelId: string;
  hidden: boolean;
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <div id={panelId} role="group" aria-label={menu.label} hidden={hidden} className="absolute inset-x-0 top-full border-b border-line bg-surface shadow-overlay">
      <Container className="flex flex-col gap-4 py-6">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {menu.items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={pathname === item.href ? "page" : undefined}
                className="group flex min-h-16 items-start gap-4 rounded-lg p-3 transition-colors duration-200 ease-soft hover:bg-ink-50"
              >
                {item.icon ? <TopicIcon name={item.icon} /> : null}
                <span className="flex flex-col gap-0.5">
                  <span className="text-base font-bold text-fg group-hover:text-primary-fg">{item.label}</span>
                  {item.description ? <span className="text-sm text-fg-muted">{item.description}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href={menu.href}
          onClick={onNavigate}
          aria-current={pathname === menu.href ? "page" : undefined}
          className="group inline-flex min-h-11 items-center gap-2 self-start rounded-full px-3 text-sm font-bold text-primary-fg hover:bg-primary-soft"
        >
          {menu.allLabel}
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 ease-soft group-hover:translate-x-1" />
        </Link>
      </Container>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  // A menu is open for the page it was opened on: navigating elsewhere closes it without an effect
  // `by` tells hover from click: a click on a menu that the pointer has just opened must not close it again
  const [open, setOpen] = useState<{ menu: NavMenu["id"]; path: string; by: "hover" | "click" } | null>(null);
  const [mobileOpenOn, setMobileOpenOn] = useState<string | null>(null);
  const mobileOpen = mobileOpenOn === pathname;
  const openMenu = open && open.path === pathname ? open.menu : null;
  const idBase = useId();
  const mobilePanelId = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggers = useRef<Partial<Record<NavMenu["id"], HTMLButtonElement | null>>>({});

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const closeMenu = () => setOpen(null);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(closeMenu, CLOSE_DELAY_MS);
  };

  useEffect(() => cancelClose, []);

  useEffect(() => {
    if (!openMenu && !mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (openMenu) triggers.current[openMenu]?.focus();
      setOpen(null);
      setMobileOpenOn(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openMenu, mobileOpen]);

  // Tabbing out of the header closes the panel; moving between its own controls does not
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
  };

  return (
    <header
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
      onBlur={onBlur}
      className="sticky top-0 z-sticky border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/80"
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="SuiteASD, pagina iniziale" className="rounded-full">
          <Logo />
        </Link>

        <nav aria-label="Principale" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_MENUS.map((menu) => {
              const expanded = openMenu === menu.id;
              const panelId = `${idBase}-${menu.id}`;
              return (
                <li key={menu.id}>
                  <button
                    type="button"
                    ref={(element) => {
                      triggers.current[menu.id] = element;
                    }}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onMouseEnter={() => {
                      cancelClose();
                      setOpen((current) =>
                        current && current.menu === menu.id && current.by === "click" ? current : { menu: menu.id, path: pathname, by: "hover" },
                      );
                    }}
                    onClick={() => setOpen(expanded && open?.by === "click" ? null : { menu: menu.id, path: pathname, by: "click" })}
                    className={cn(
                      linkClasses,
                      "gap-1.5",
                      expanded || isCurrent(pathname, menu.href) ? "bg-ink-100 text-fg" : "text-fg-muted hover:bg-ink-100 hover:text-fg",
                    )}
                  >
                    {menu.label}
                    <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-200 ease-soft", expanded && "rotate-180")} />
                  </button>
                  <MenuPanel menu={menu} panelId={panelId} hidden={!expanded} pathname={pathname} onNavigate={closeMenu} />
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a href={APP_LINKS.login} className={cn(linkClasses, "hidden text-fg-muted hover:bg-ink-100 hover:text-fg sm:inline-flex")}>
            Accedi
          </a>
          <a href={APP_LINKS.signup} className={cn(buttonClasses({ size: "md" }), "hidden sm:inline-flex")}>
            {CTA_LABEL}
          </a>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls={mobilePanelId}
            onClick={() => setMobileOpenOn(mobileOpen ? null : pathname)}
            className="inline-flex size-11 items-center justify-center rounded-full text-fg hover:bg-ink-100 md:hidden"
          >
            {mobileOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
            <span className="sr-only">{mobileOpen ? "Chiudi il menu" : "Apri il menu"}</span>
          </button>
        </div>
      </Container>

      <MobileMenu id={mobilePanelId} hidden={!mobileOpen} onNavigate={() => setMobileOpenOn(null)} />
    </header>
  );
}
