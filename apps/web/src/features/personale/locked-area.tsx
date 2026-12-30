"use client";

import { Lock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { SectionHeading } from "@/components/ui";
import { Logo } from "@/components/ui/logo";
import { SiteFooter } from "@/components/ui/site-footer";
import { useAuth } from "@/features/auth/auth-provider";
import { parseCode } from "@/features/iscrizioni/join-code";
import { LinkSociety } from "@/features/iscrizioni/link-society";
import { LogoutButton } from "@/features/shell/logout-button";
import { ADMIN_ENTRIES, HOME_ITEM, PERSONAL_NAV_ITEMS } from "@/features/shell/nav-items";

/** The address of the home can carry the code of a link the person opened while already signed in. */
export const CODE_PARAM = "codice";

const HOME_ID = "casa";
const PROFILE_ID = "profilo";
/** The sections that open once the account is linked, as the menu of the area the person will work in names them. */
const PERSONAL_SECTIONS = PERSONAL_NAV_ITEMS.filter((item) => item.id !== HOME_ID && item.id !== PROFILE_ID);
const OFFICE_SECTIONS = ADMIN_ENTRIES.filter((entry) => entry.id !== HOME_ITEM.id);

/**
 * The dashboard of an account that no society has linked yet. The menu is there but closed: nothing is asked to the
 * server about any society, and the only thing to do is to enter the code.
 */
export function LockedArea() {
  const { me } = useAuth();
  const linkCode = useSearchParams().get(CODE_PARAM);
  if (!me) return null;
  const fullName = `${me.user.firstName} ${me.user.lastName}`;
  const signedUpAs = me.signedUpAs ?? "ATLETA";
  const sections = signedUpAs === "ATLETA" || signedUpAs === "GENITORE" ? PERSONAL_SECTIONS : OFFICE_SECTIONS;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line p-4 lg:flex">
        <span className="self-start px-2 pt-2">
          <Logo size={32} />
        </span>
        <ul aria-label="Sezioni bloccate" className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {sections.map((item) => (
            <li key={item.id} className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-fg-muted">
              <item.icon aria-hidden="true" className="size-5 shrink-0" />
              <span className="flex-1">{item.label}</span>
              <Lock aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only">bloccata</span>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <p className="min-w-0 flex-1 truncate px-2 text-sm font-semibold text-fg">{fullName}</p>
          <LogoutButton iconOnly />
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-sticky flex h-14 items-center justify-between gap-4 border-b border-line bg-surface pl-5 pr-3 lg:hidden">
          <Logo size={28} />
          <LogoutButton iconOnly />
        </header>
        <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pb-10 pt-6 outline-none sm:px-8 lg:px-12 lg:pt-12">
          <SectionHeading
            as="h1"
            title={`Ciao ${me.user.firstName}`}
            description="Il tuo account non è ancora collegato a una società."
          />
          <section aria-labelledby="unlock-title" className="flex flex-col gap-4 rounded-lg border border-line p-4 sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 id="unlock-title" className="text-lg font-semibold text-fg">
                Collegati alla tua società
              </h2>
              <p className="text-sm text-fg-muted">Con il codice sblocchi la tua area e vedi i tuoi dati.</p>
            </div>
            <LinkSociety signedUpAs={signedUpAs} initialCode={linkCode ? parseCode(linkCode) : null} />
          </section>
          <section aria-labelledby="locked-title" className="flex flex-col gap-3 lg:hidden">
            <h2 id="locked-title" className="text-sm font-semibold text-fg">
              Si sbloccano con il codice
            </h2>
            <ul className="divide-y divide-line">
              {sections.map((item) => (
                <li key={item.id} className="flex min-h-11 items-center gap-3 text-sm text-fg-muted">
                  <item.icon aria-hidden="true" className="size-5 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  <Lock aria-hidden="true" className="size-4 shrink-0" />
                </li>
              ))}
            </ul>
          </section>
        </main>
        <SiteFooter className="mx-auto w-full max-w-3xl px-5 pb-10 sm:px-8 lg:px-12" />
      </div>
    </div>
  );
}
