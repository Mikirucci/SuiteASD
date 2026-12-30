import { ChevronDown, Hand, Zap } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { AUTOMATIONS } from "@/content/features";
import { WEEK, type WeekDay } from "@/content/week";
import { cn } from "@/lib/cn";

/** The week of the example society, grouped by day: the days with a tap of the administrator are the exception. */
function groupByDay(entries: readonly WeekDay[]): { day: string; entries: WeekDay[] }[] {
  const days: { day: string; entries: WeekDay[] }[] = [];
  for (const entry of entries) {
    const last = days.at(-1);
    if (last && last.day === entry.day) last.entries.push(entry);
    else days.push({ day: entry.day, entries: [entry] });
  }
  return days;
}

const DAYS = groupByDay(WEEK);
const APP_JOBS = WEEK.filter((entry) => !entry.mine).length;
const TAPS = WEEK.filter((entry) => entry.mine).length;

/** The two kinds of line of the calendar, named once so that no tile has to explain itself. */
function Legend() {
  return (
    <ul aria-label="Legenda" className="flex flex-wrap gap-3 text-sm font-bold">
      <li className="inline-flex items-center gap-2 rounded-full bg-success-soft px-4 py-2 text-success">
        <Zap aria-hidden="true" className="size-4" fill="currentColor" />
        Automatico: lo fa l&apos;app
      </li>
      <li className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-white">
        <Hand aria-hidden="true" className="size-4" />
        Lo fai tu
      </li>
    </ul>
  );
}

export function Week() {
  return (
    <section aria-labelledby="settimana" className="py-24 md:py-32">
      <Container className="flex flex-col gap-10">
        <Reveal className="flex flex-col gap-6">
          <SectionHeading
            id="settimana"
            title="Una settimana con SuiteASD"
            highlight="SuiteASD"
            description={`Nella società di esempio, con le automazioni accese, l'app fa ${APP_JOBS} lavori da sola. A te restano ${TAPS} tocchi.`}
            className="max-w-2xl"
          />
          <Legend />
        </Reveal>

        <Reveal>
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {DAYS.map(({ day, entries }) => (
              <li key={day} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
                <h3 className="text-base font-extrabold text-fg">{day}</h3>
                <ul className="flex flex-col gap-3">
                  {entries.map((entry) => (
                    <li
                      key={entry.text}
                      className={cn(
                        "flex flex-col gap-3 rounded-lg p-3 text-sm",
                        entry.mine ? "bg-primary text-white" : "border border-success-line bg-success-soft text-fg",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs font-bold",
                          entry.mine ? "bg-brand-900/30 text-white" : "bg-surface text-success",
                        )}
                      >
                        {entry.mine ? <Hand aria-hidden="true" className="size-3.5" /> : <Zap aria-hidden="true" className="size-3.5" fill="currentColor" />}
                        {entry.mine ? "Lo fai tu" : "Automatico"}
                      </span>
                      {entry.text}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            <li className="flex flex-col justify-end gap-2 rounded-xl bg-primary-soft p-6">
              <p className="text-5xl font-extrabold tracking-title text-primary-fg">{APP_JOBS}</p>
              <p className="text-base text-fg">lavori fatti dall&apos;app, contro {TAPS} tocchi tuoi.</p>
            </li>
          </ol>
        </Reveal>

        <details className="group rounded-xl border border-line-strong">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-5 text-lg font-extrabold text-fg">
            Vedi tutte le {AUTOMATIONS.length} automazioni
            <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
          </summary>
          <ul className="grid gap-x-10 gap-y-5 border-t border-line p-5 sm:grid-cols-2">
            {AUTOMATIONS.map((automation) => (
              <li key={automation.name}>
                <p className="font-bold text-fg">{automation.name}</p>
                <p className="text-base text-fg-muted">{automation.description}</p>
              </li>
            ))}
          </ul>
        </details>
      </Container>
    </section>
  );
}
