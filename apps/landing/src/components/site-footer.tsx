import Link from "next/link";
import Image from "next/image";
import { GUIDES } from "@/content/guides";
import { APP_LINKS, CTA_LABEL, MAIN_NAV, TAGLINE, VATO24 } from "@/content/site";
import { Container } from "./ui/container";
import { Logo } from "./ui/logo";

const linkClasses = "inline-flex min-h-11 items-center text-sm text-fg-muted transition-colors duration-200 hover:text-fg hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink-50">
      <section id="contatti" aria-labelledby="titolo-contatti" className="bg-ink-950 py-16 text-white">
        <Container className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div className="flex flex-col items-start gap-5">
            <Image src="/vato24/vato24-orizzontale-bianco.svg" width={180} height={48} alt="VATO24" unoptimized className="h-auto w-44" />
            <h2 id="titolo-contatti" className="max-w-md text-balance text-2xl font-extrabold tracking-title">
              SuiteASD è il primo tassello di VATO24
            </h2>
            <p className="max-w-md text-base text-ink-300">Lo costruiamo noi. Se hai una domanda o vuoi provarlo con la tua società, scrivici.</p>
          </div>
          <ul className="flex flex-col gap-3">
            {[
              { href: `mailto:${VATO24.email}`, label: "Email", value: VATO24.email },
              { href: VATO24.instagram, label: "Instagram", value: VATO24.instagramHandle },
              { href: VATO24.site, label: "Il sito di VATO24", value: "Tutto quello che facciamo" },
            ].map((contact) => (
              <li key={contact.label}>
                <a href={contact.href} className="flex min-h-16 flex-col justify-center rounded-lg border border-ink-700 px-5 py-3 hover:border-white">
                  <span className="text-sm text-ink-300">{contact.label}</span>
                  <span className="break-all text-lg font-bold">{contact.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>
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
        <Container className="py-4 text-xs text-fg-muted">© 2026 SuiteASD, un prodotto VATO24</Container>
      </div>
    </footer>
  );
}
