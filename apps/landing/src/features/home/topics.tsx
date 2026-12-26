import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { TopicIcon } from "@/components/ui/topic-icon";
import { TOPICS, topicHref, type Topic, type TopicId } from "@/content/features";
import { screen } from "@/content/screens";
import { cn } from "@/lib/cn";

/** Six topics on a six-column grid: 4+2, 2+4, 3+3. Phones get one column. */
const SPAN: Record<TopicId, string> = {
  persone: "md:col-span-4",
  calendario: "md:col-span-2",
  soldi: "md:col-span-2",
  campionato: "md:col-span-4",
  logistica: "md:col-span-3",
  comunicazioni: "md:col-span-3",
};

/** The cells that have a photograph of the platform get a tinted background, the others stay white. */
function Cell({ topic }: { topic: Topic }) {
  const image = topic.shot ? screen(topic.shot.screen) : null;
  const wide = topic.id === "persone" || topic.id === "campionato";
  return (
    <li className={cn("relative flex", SPAN[topic.id])}>
      <article
        className={cn(
          "group relative flex w-full flex-col gap-6 overflow-hidden rounded-xl border p-6 transition-[border-color,box-shadow] duration-300 ease-soft hover:border-primary hover:shadow-raised sm:p-8",
          image ? "border-line bg-primary-soft" : "border-line bg-surface",
          wide && "md:flex-row md:items-stretch md:gap-8",
        )}
      >
        <div className={cn("flex flex-col gap-4", wide && "md:w-[45%]")}>
          <TopicIcon name={topic.icon} className="bg-surface" />
          <h3 className="text-xl font-extrabold tracking-title text-fg">
            <Link href={topicHref(topic.id)} className="after:absolute after:inset-0 after:content-['']">
              {topic.name}
            </Link>
          </h3>
          <p className="text-base text-fg-muted">{topic.summary}</p>
          <ul className="flex flex-wrap gap-2">
            {topic.highlights.map((highlight) => (
              <li key={highlight} className="rounded-full border border-line-strong bg-surface px-3 py-1 text-sm font-semibold text-fg">
                {highlight}
              </li>
            ))}
          </ul>
          <span className="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-bold text-primary-fg">
            Scopri tutto
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 ease-soft group-hover:translate-x-1" />
          </span>
        </div>

        {topic.shot && image ? (
          <div className={cn("relative h-48 overflow-hidden rounded-lg border border-line bg-surface shadow-soft", wide ? "md:h-auto md:min-h-64 md:flex-1" : "sm:h-40")}>
            <Image
              src={image.src}
              alt={topic.shot.alt}
              fill
              sizes={wide ? "(min-width: 1152px) 460px, (min-width: 768px) 40vw, 100vw" : "(min-width: 1152px) 540px, 100vw"}
              className="object-cover object-left-top"
            />
          </div>
        ) : null}
      </article>
    </li>
  );
}

/** What the society gets, in six topics. Arbitri, divise, palestre and trasferte live together under logistics. */
export function Topics() {
  return (
    <section aria-labelledby="argomenti" className="bg-ink-50 py-24 md:py-32">
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading
            id="argomenti"
            title="Tutto quello che serve a una società"
            highlight="una società"
            description="Sei argomenti, dalle scadenze dei certificati agli arbitri, dalle divise alle quote. Ognuno ha le sue automazioni."
            className="max-w-2xl"
          />
        </Reveal>
        <Reveal>
          <ul className="grid gap-4 md:grid-cols-6">
            {TOPICS.map((topic) => (
              <Cell key={topic.id} topic={topic} />
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
