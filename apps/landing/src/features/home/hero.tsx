import Image from "next/image";
import { buttonClasses } from "@/components/ui/button-styles";
import { Container } from "@/components/ui/container";
import { CtaLink } from "@/components/ui/cta-link";
import { PhoneDevice } from "@/components/ui/frames";
import { HERO } from "@/content/home";
import { screen } from "@/content/screens";
import { formatPrice, PLANS } from "@/content/pricing";
import { VATO24 } from "@/content/site";
import { Convocation } from "./convocation";

const SOCIETY_PRICE = PLANS.find((plan) => plan.featured)?.priceEuro ?? 0;

const JUMPS = [
  { href: "#come-funziona", label: "Come funziona" },
  { href: "#per-chi", label: "Per chi è" },
  { href: "#funzioni", label: "Cosa fa" },
  { href: "#sport-e-discipline", label: "Sport" },
  { href: "#costi", label: "Quanto costa" },
  { href: "#domande-frequenti", label: "Domande" },
  { href: "#contatti", label: "Contatti" },
] as const;

/** The pitch: the promise, a call-up to try, and the shortcuts to everything on the page. */
export function Hero() {
  const [first, second] = HERO.lines;
  const phone = screen("phone-home");
  return (
    <>
      <section aria-labelledby="titolo-principale" className="pitch overflow-hidden text-white">
        <Container className="grid items-center gap-12 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div className="flex flex-col items-start">
            <a href={VATO24.site} className="inline-flex min-h-11 items-center gap-3 rounded-full text-sm font-bold text-white hover:underline">
              <span aria-hidden="true" className="flex h-9 w-6 items-center justify-center rounded-sm bg-white">
                <span className="size-1.5 rounded-full bg-ink-900" />
              </span>
              Un prodotto VATO24
            </a>
            <h1 id="titolo-principale" className="mt-6 animate-rise-in text-balance text-3xl font-extrabold tracking-title sm:text-4xl lg:text-5xl">
              <span className="block">{first}</span> <span className="block text-mint-200">{second}</span>
              <span className="sr-only"> {HERO.topic}</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg text-white">{HERO.subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 self-stretch sm:flex-row sm:self-start">
              <CtaLink variant="inverse" />
              <a href="#come-funziona" className={buttonClasses({ variant: "inverse", size: "lg" }) + " !bg-transparent !text-white ring-2 ring-inset ring-white hover:!bg-brand-700"}>
                {HERO.secondaryCta}
              </a>
            </div>
            <p className="mt-6 text-sm font-bold text-white">
              Una squadra è gratis. Tutta la società {formatPrice(SOCIETY_PRICE)} all&apos;anno.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <PhoneDevice className="mx-auto w-56 sm:w-64">
              {/* Below the dynamic island, so the header of the app stays readable */}
              <div className="absolute inset-x-0 bottom-0 top-[6%]">
                <Image src={phone.src} alt={HERO.imageAlt} fill sizes="256px" priority className="object-cover object-top" />
              </div>
            </PhoneDevice>
            <div className="relative -mt-40">
              <Convocation />
            </div>
          </div>
        </Container>
      </section>

      <nav aria-label="Cosa cerchi" className="border-b border-line bg-surface">
        <Container>
          <ul className="flex flex-wrap items-center gap-2 py-4">
            {JUMPS.map((jump) => (
              <li key={jump.href}>
                <a
                  href={jump.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-bold text-fg hover:border-primary hover:text-primary-fg"
                >
                  {jump.label}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>
    </>
  );
}
