import type { ReactNode } from "react";
import { CourtLines } from "@/components/ui/court-lines";
import { Logo } from "@/components/ui/logo";
import { SiteFooter } from "@/components/ui/site-footer";

/** Frame of login and registration: the form, and on large screens the promise of the product beside it. */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-court text-white lg:block">
        <CourtLines className="-right-1/3 top-[38%] w-[150%] max-w-none -translate-y-1/2 -rotate-[24deg]" />
        <div className="sticky top-0 flex h-dvh flex-col justify-between p-12 xl:p-16">
          <Logo size={40} onColor />
          <div className="flex max-w-md flex-col gap-4">
            <p className="text-2xl font-semibold tracking-title">
              <span className="block">Tu pensi alla squadra.</span> <span className="block">Al resto, l&apos;app.</span>
            </p>
            <p className="text-balance text-base text-white/85">Calendario, documenti e quote della tua società, in un posto solo.</p>
          </div>
        </div>
      </aside>
      <div className="flex min-h-dvh flex-col px-5 py-8 sm:px-8 lg:px-12">
        <Logo size={36} className="lg:hidden" />
        <main id="main" className="flex flex-1 flex-col pt-12 sm:items-center sm:justify-center sm:py-12">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <SiteFooter className="mt-12 w-full sm:mx-auto sm:max-w-sm" />
      </div>
    </div>
  );
}

/** Single-column frame for the pages a link opens (enrolment, invitation, password) and for the legal texts. */
export function PublicFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface px-5 py-8 sm:items-center sm:px-8 sm:py-12">
      <div className="w-full max-w-xl">
        <Logo size={36} />
      </div>
      <main id="main" className="w-full max-w-xl flex-1 pt-10 sm:pt-12">
        {children}
      </main>
      <SiteFooter className="mt-12 w-full max-w-xl" />
    </div>
  );
}

export function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-semibold tracking-title text-fg">{title}</h1>
      <p className="mt-2 text-base text-fg-muted">{description}</p>
    </div>
  );
}
