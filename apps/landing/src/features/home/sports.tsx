import { PersonStanding, Trophy, Users } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SPORT_GROUPS, SPORTS_SECTION, TABLE_SPORT, type SportGroup } from "@/content/sports";
import { cn } from "@/lib/cn";

const GROUP_ICON = { squadra: Users, individuali: PersonStanding } as const;

function Group({ group }: { group: SportGroup }) {
  const Icon = GROUP_ICON[group.id];
  return (
    <li className="flex">
      <article className="flex w-full flex-col gap-6 rounded-xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-4">
          <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-lg bg-primary-soft text-primary-fg">
            <Icon className="size-5" />
          </span>
          <h3 className="text-xl font-extrabold tracking-title text-fg">{group.title}</h3>
          <p className="text-base text-fg-muted">{group.covers}</p>
        </div>
        <ul className="mt-auto flex flex-wrap gap-2">
          {group.sports.map((sport) => {
            const withTable = sport === TABLE_SPORT;
            return (
              <li
                key={sport}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-base font-semibold",
                  withTable ? "border-primary bg-primary-soft text-primary-fg" : "border-line-strong bg-surface text-fg",
                )}
              >
                {sport}
                {withTable ? (
                  <>
                    <Trophy aria-hidden="true" className="size-4" />
                    <span className="sr-only">, con classifica automatica</span>
                  </>
                ) : null}
              </li>
            );
          })}
        </ul>
      </article>
    </li>
  );
}

/** Which sports the platform fits: the society part is the same everywhere, only the championship table is volleyball. */
export function Sports() {
  return (
    <section id="sport-e-discipline" aria-labelledby="sport" className="py-20 md:py-28">
      <Container className="flex flex-col gap-12">
        <Reveal>
          <SectionHeading
            id="sport"
            title={SPORTS_SECTION.title}
            highlight={SPORTS_SECTION.highlight}
            description={SPORTS_SECTION.description}
            className="max-w-2xl"
          />
        </Reveal>
        <Reveal className="flex flex-col gap-6">
          <ul className="grid gap-4 md:grid-cols-2">
            {SPORT_GROUPS.map((group) => (
              <Group key={group.id} group={group} />
            ))}
          </ul>
          <p className="flex items-center gap-2 text-sm text-fg-muted">
            <Trophy aria-hidden="true" className="size-4 shrink-0 text-primary-fg" />
            {SPORTS_SECTION.note}
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
