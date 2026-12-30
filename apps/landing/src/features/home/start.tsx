import { Container } from "@/components/ui/container";
import { CtaLink } from "@/components/ui/cta-link";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { START_STEPS } from "@/content/home";

/** How to begin in three steps, side by side. */
export function Start() {
  return (
    <section aria-labelledby="inizio" className="bg-ink-50 py-20 md:py-28">
      <Container className="flex flex-col gap-10">
          <Reveal>
            <SectionHeading
              id="inizio"
              title="Operativi in un pomeriggio"
              highlight="un pomeriggio"
              description={"Non serve spegnere quello che usi oggi: porta dentro i dati che hai e comincia da una squadra."}
              className="max-w-xl"
            />
          </Reveal>

          <ol className="grid gap-6 md:grid-cols-3">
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
      </Container>
    </section>
  );
}
