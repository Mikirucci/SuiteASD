import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { QUESTIONS } from "@/content/home";

/** The three questions every president asks each week, with the answer of the app under each. */
export function Questions() {
  return (
    <section aria-labelledby="domande-del-presidente" className="py-24 md:py-32">
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading id="domande-del-presidente" title="Le domande che ti fai ogni settimana" highlight="ogni settimana" className="max-w-2xl" />
        </Reveal>
        <ul className="divide-y divide-line border-y border-line">
          {QUESTIONS.map((item) => (
            <li key={item.question}>
              <Reveal className="grid gap-3 py-8 md:grid-cols-[1fr_1fr] md:gap-12 md:py-10">
                <h3 className="text-balance text-xl font-extrabold tracking-title text-fg sm:text-2xl">{item.question}</h3>
                <p className="max-w-prose text-lg text-fg-muted">{item.answer}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
