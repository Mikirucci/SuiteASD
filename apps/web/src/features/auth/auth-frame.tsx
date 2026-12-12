import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";
import { SectionHeading } from "@/components/ui/section-heading";
import { SiteFooter } from "@/components/ui/site-footer";

const AUTOMATIONS = [
  "Ricordare le quote",
  "Controllare i certificati",
  "Inviare le convocazioni",
  "Aggiornare le classifiche",
  "Emettere le ricevute",
  "Avvisare atleti e genitori",
] as const;

/** Two-column frame for login and registration: brand promise on large screens, form always. */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between p-12 lg:flex xl:p-16">
        <Logo size={44} />
        <div className="flex max-w-md flex-col gap-8">
          <SectionHeading
            label="Gestione delegata"
            title="Tu pensi alla squadra. Al resto, l'app."
            highlight="Al resto, l'app."
            description="Le attività ripetitive si gestiscono da sole. Ogni automazione è visibile e puoi disattivarla quando vuoi."
            as="h2"
          />
          <ul className="flex flex-col gap-3">
            {AUTOMATIONS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm font-medium text-fg">
                <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-mint-700 text-white">
                  <Check className="size-3.5" strokeWidth={3.5} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm font-medium text-fg-muted">Ordine. Efficienza. Una sola app.</p>
      </aside>
      <div className="flex min-h-dvh flex-col px-5 py-10 sm:px-8">
        <main id="main" className="flex flex-1 items-center justify-center">
          <div className="flex w-full max-w-md flex-col gap-8">
            <Logo size={40} className="lg:hidden" />
            <Card padding="lg" className="rounded-xl">
              {children}
            </Card>
          </div>
        </main>
        <SiteFooter className="mx-auto mt-8 w-full max-w-md" />
      </div>
    </div>
  );
}

/** Single-column frame for pages opened by people outside the administration (e.g. the enrolment link): no pitch for managers. */
export function PublicFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center gap-6 px-5 py-8 sm:px-8 sm:py-12">
      <Logo size={40} />
      <main id="main" className="w-full max-w-xl flex-1">
        <Card padding="lg" className="rounded-xl">
          {children}
        </Card>
      </main>
      <SiteFooter className="w-full max-w-xl" />
    </div>
  );
}

export function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-xl font-semibold tracking-title text-fg sm:text-2xl">{title}</h1>
      <p className="mt-1 text-sm text-fg-muted">{description}</p>
    </div>
  );
}
