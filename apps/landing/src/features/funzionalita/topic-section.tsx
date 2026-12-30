import { Container } from "@/components/ui/container";
import { AutoMark } from "@/components/ui/chip";
import { Reveal } from "@/components/ui/reveal";
import { TopicIcon } from "@/components/ui/topic-icon";
import type { Topic } from "@/content/features";
import { cn } from "@/lib/cn";

/** One topic of the features page: what it is on the left, six short items on the right. Bands alternate white and grey. */
export function TopicSection({ topic, tinted }: { topic: Topic; tinted: boolean }) {
  const headingId = `${topic.id}-titolo`;
  return (
    <section id={topic.id} aria-labelledby={headingId} className={cn("py-16 md:py-24", tinted && "bg-ink-50")}>
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          <TopicIcon name={topic.icon} />
          <h2 id={headingId} className="text-balance text-2xl font-extrabold tracking-title text-fg">
            {topic.name}
          </h2>
          <p className="text-lg font-bold text-primary-fg">{topic.tagline}</p>
          <p className="max-w-prose text-base text-fg-muted">{topic.summary}</p>
        </Reveal>

        <Reveal>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {topic.items.map((item) => (
              <li key={item.name} className="flex flex-col gap-2 border-t border-line-strong pt-4">
                <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-fg">
                  {item.name}
                  {item.auto ? <AutoMark /> : null}
                </h3>
                <p className="text-base text-fg-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
