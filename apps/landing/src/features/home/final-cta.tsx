import { Container } from "@/components/ui/container";
import { CtaLink } from "@/components/ui/cta-link";
import { Reveal } from "@/components/ui/reveal";
import { CLOSING } from "@/content/home";

/** The closing: one block of brand blue, the only large coloured area of the page. */
export function FinalCta() {
  return (
    <section aria-labelledby="chiusura" className="py-24 md:py-32">
      <Container>
        <Reveal className="flex flex-col items-center gap-6 rounded-xl bg-primary px-6 py-16 text-center sm:px-12 sm:py-20">
          <h2 id="chiusura" className="max-w-2xl text-balance text-2xl font-extrabold tracking-title text-white sm:text-3xl">
            {CLOSING.title}
          </h2>
          <p className="max-w-xl text-pretty text-lg text-brand-100">{CLOSING.text}</p>
          <CtaLink variant="inverse" className="mt-2" />
        </Reveal>
      </Container>
    </section>
  );
}
