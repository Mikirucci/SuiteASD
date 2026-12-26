import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface SettingsSectionProps {
  title: ReactNode;
  description?: ReactNode;
  /** The one action of the section ("Aggiungi"), beside its title. */
  action?: ReactNode;
  /** Accessible name, when the title alone does not say whose data it is. */
  label?: string;
  children: ReactNode;
  className?: string;
}

/** A section of a settings page: what it is about on the left, the controls on one surface on the right; stacked on a phone. */
export function SettingsSection({ title, description, action, label, children, className }: SettingsSectionProps) {
  const headingId = useId();
  return (
    <section
      aria-label={label}
      aria-labelledby={label ? undefined : headingId}
      className="grid gap-3 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-8"
    >
      <div className="flex items-start justify-between gap-4 lg:flex-col lg:gap-3 lg:pt-4">
        <div className="min-w-0">
          <h2 id={headingId} className="text-base font-semibold tracking-title text-fg">
            {title}
          </h2>
          {description ? <p className="mt-1 text-sm text-fg-muted">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn("flex min-w-0 flex-col gap-4 rounded-lg bg-surface p-4 shadow-soft sm:p-5", className)}>{children}</div>
    </section>
  );
}
