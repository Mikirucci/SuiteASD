import { Container } from "@/components/ui/container";
import { CtaLink } from "@/components/ui/cta-link";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { START_STEPS, VIDEO } from "@/content/home";
import { PromoVideo } from "./promo-video";

/** How to begin in three steps, next to the presentation video. The id is the target of the hero's second button. */
export function Start() {
  return (
    <section id="video" aria-labelledby="inizio" className="bg-ink-50 py-24 md:py-32">
      <Container className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div className="flex flex-col gap-10">
          <Reveal>
            <SectionHeading
              id="inizio"
              title="Operativi in un pomeriggio"
              highlight="un pomeriggio"
              description={`Non serve spegnere quello che usi oggi. Guarda il video di ${VIDEO.seconds} secondi e porta dentro i dati che hai.`}
              className="max-w-xl"
            />
          </Reveal>

          <ol className="flex flex-col gap-6">
            {START_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-5">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-extrabold text-white"
                >
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-extrabold tracking-title text-fg">{step.title}</h3>
                  <p className="text-base text-fg-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <CtaLink className="self-start" />
        </div>

        <Reveal>
          <PromoVideo />
        </Reveal>
      </Container>
    </section>
  );
}
