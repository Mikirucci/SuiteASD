import { Check } from "lucide-react";
import Image from "next/image";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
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
      className={cn("h-auto rounded-xl border border-line bg-surface shadow-raised", phone ? "w-[31%] min-w-0" : "w-full")}
    />
  );
}

/** What each role finds in the app, one below the other: nothing to tap, only to scroll. */
export function Roles() {
  return (
    <section aria-labelledby="titolo-ruoli" className="bg-ink-50 py-20 md:py-28">
      <Container className="flex flex-col gap-20 md:gap-28">
        <h2 id="titolo-ruoli" className="max-w-2xl text-balance text-2xl font-extrabold tracking-title text-fg sm:text-3xl">
          Ognuno vede la sua parte
        </h2>
        {ROLES.map((role) => (
          <Reveal key={role.id} className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
            <div className="flex flex-col gap-5">
              <p className="self-start rounded-full bg-primary px-4 py-1 text-sm font-bold text-white">{role.label}</p>
              <h3 className="text-xl font-extrabold tracking-title text-fg sm:text-2xl">{role.title}</h3>
              <ul className="flex flex-col gap-3">
                {role.points.map((point) => (
                  <li key={point} className="flex gap-3 text-base text-fg">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className={cn("flex min-w-0 gap-3 sm:gap-4", role.id !== "famiglie" && "flex-col")}>
              {role.shots.map((shot) => (
                <Shot key={shot.screen} name={shot.screen} alt={shot.alt} />
              ))}
            </div>
          </Reveal>
        ))}
        <p className="text-sm text-fg-muted">Schermate dell&apos;app con una società di esempio.</p>
      </Container>
    </section>
  );
}
