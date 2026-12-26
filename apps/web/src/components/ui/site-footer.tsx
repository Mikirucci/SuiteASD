import Link from "next/link";
import { LEGAL_LINKS, type LegalLink } from "@/config/legal-links";
import { cn } from "@/lib/cn";

/** Quiet footer closing a page: product name and, when there are any, the legal links. */
export function SiteFooter({ links = LEGAL_LINKS, className }: { links?: readonly LegalLink[]; className?: string }) {
  return (
    <footer className={cn("flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-fg-muted", className)}>
      <p>SuiteASD</p>
      {links.length > 0 ? (
        <nav aria-label="Informazioni legali">
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-6 items-center rounded-sm underline-offset-4 hover:text-fg hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </footer>
  );
}
