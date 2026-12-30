import { Check } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { QUESTIONS } from "@/content/home";

/** The three questions every president asks each week: the problem on the dark face, the answer on the white one. */
export function Questions() {
  return (
    <section id="come-funziona" aria-labelledby="domande-del-presidente" className="bg-ink-950 py-20 md:py-28">
      <Container className="flex flex-col gap-10">
        <h2 id="domande-del-presidente" className="max-w-2xl text-balance text-2xl font-extrabold tracking-title text-white sm:text-3xl">
          Le domande che ti fai ogni settimana
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {QUESTIONS.map((item) => (
            <li key={item.question} className="flex">
              <Reveal className="flex w-full flex-col overflow-hidden rounded-xl border border-ink-700">
                <h3 className="p-6 text-balance text-2xl font-extrabold tracking-title text-white">{item.question}</h3>
                <p className="mt-auto flex grow flex-col gap-3 bg-surface p-6 text-base text-fg">
                  <Check aria-hidden="true" className="size-6 text-success" />
                  {item.answer}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
