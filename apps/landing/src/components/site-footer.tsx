import Link from "next/link";
import { GUIDES } from "@/content/guides";
import { APP_LINKS, CTA_LABEL, MAIN_NAV, TAGLINE } from "@/content/site";
import { Container } from "./ui/container";
import { Logo } from "./ui/logo";

const linkClasses = "inline-flex min-h-11 items-center text-sm text-fg-muted transition-colors duration-200 hover:text-fg hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink-50">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1.4fr]">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-fg-muted">{TAGLINE} Il gestionale per le società sportive.</p>
        </div>

        <nav aria-label="Prodotto" className="flex flex-col">
          <p className="mb-1 text-sm font-bold text-fg">Prodotto</p>
          {MAIN_NAV.filter((item) => item.href !== "/guide").map((item) => (
            <Link key={item.href} href={item.href} className={linkClasses}>
              {item.label}
            </Link>
          ))}
          <a href={APP_LINKS.login} className={linkClasses}>
            Accedi
          </a>
          <a href={APP_LINKS.signup} className={linkClasses}>
            {CTA_LABEL}
          </a>
        </nav>

        <nav aria-label="Guide" className="flex flex-col">
          <p className="mb-1 text-sm font-bold text-fg">Guide per le società</p>
          {GUIDES.map((guide) => (
            <Link key={guide.slug} href={`/guide/${guide.slug}`} className={linkClasses}>
              {guide.title}
            </Link>
          ))}
        </nav>
      </Container>
      <div className="border-t border-line">
        <Container className="py-4 text-xs text-fg-muted">© 2026 SuiteASD</Container>
      </div>
    </footer>
  );
}
