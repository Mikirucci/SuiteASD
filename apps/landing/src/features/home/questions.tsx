import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { QUESTIONS } from "@/content/home";

/** The three questions every president asks each week, answered one after the other while scrolling. */
export function Questions() {
  return (
    <section id="come-funziona" aria-labelledby="domande-del-presidente" className="bg-ink-950 py-20 md:py-28">
      <Container className="flex max-w-3xl flex-col gap-16 md:gap-24">
        <h2 id="domande-del-presidente" className="text-balance text-lg font-bold text-mint-200">
          Le domande che ti fai ogni settimana
        </h2>
        {QUESTIONS.map((item) => (
          <Reveal key={item.question} className="flex flex-col gap-4">
            <h3 className="text-balance text-3xl font-extrabold tracking-title text-white sm:text-4xl">{item.question}</h3>
            <p className="max-w-2xl text-pretty text-lg text-ink-300">{item.answer}</p>
          </Reveal>
        ))}
      </Container>
    </section>
  );
}
