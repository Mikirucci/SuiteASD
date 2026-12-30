"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { Check } from "lucide-react";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { ROLES } from "@/content/home";
import { screen, type ScreenName } from "@/content/screens";
import { cn } from "@/lib/cn";

function Shot({ name, alt }: { name: ScreenName; alt: string }) {
  const image = screen(name);
  const phone = name.startsWith("phone-");
  return (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt={alt}
      sizes={phone ? "220px" : "(min-width: 1024px) 640px, 100vw"}
      className={cn("h-auto rounded-xl border border-line bg-surface shadow-raised", phone ? "w-52 shrink-0 snap-center" : "w-full")}
    />
  );
}

/** "Who are you?": one tap shows the part of the app that role uses. */
export function Roles() {
  return (
    <section id="per-chi" aria-labelledby="titolo-ruoli" className="bg-ink-50 py-20 md:py-28">
      <Container className="flex flex-col gap-8">
        <h2 id="titolo-ruoli" className="max-w-2xl text-balance text-2xl font-extrabold tracking-title text-fg sm:text-3xl">
          Tu chi sei? Guarda la tua parte
        </h2>
        <Tabs.Root defaultValue={ROLES[0].id} className="flex flex-col gap-8">
          <Tabs.List aria-label="Scegli il tuo ruolo" className="flex flex-wrap gap-2">
            {ROLES.map((role) => (
              <Tabs.Trigger
                key={role.id}
                value={role.id}
                className="min-h-12 rounded-full border border-line-strong bg-surface px-5 text-base font-bold text-fg transition-colors duration-200 hover:border-primary data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-white"
              >
                {role.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {ROLES.map((role) => (
            <Tabs.Content key={role.id} value={role.id} className="grid animate-panel-in gap-8 lg:grid-cols-[0.7fr_1.3fr]">
              <div className="flex flex-col gap-5">
                <h3 className="text-xl font-extrabold tracking-title text-fg sm:text-2xl">{role.title}</h3>
                <ul className="flex flex-col gap-3">
                  {role.points.map((point) => (
                    <li key={point} className="flex gap-3 text-base text-fg">
                      <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
                      {point}
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-fg-muted">Schermate dell&apos;app con una società di esempio.</p>
              </div>
              <div
                tabIndex={0}
                role="group"
                aria-label={`Schermate: ${role.label}`}
                className={cn("flex min-w-0 gap-4", role.id === "famiglie" ? "snap-x overflow-x-auto pb-4" : "flex-col")}
              >
                {role.shots.map((shot) => (
                  <Shot key={shot.screen} name={shot.screen} alt={shot.alt} />
                ))}
              </div>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </Container>
    </section>
  );
}
