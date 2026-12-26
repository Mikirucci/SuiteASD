import { Container } from "@/components/ui/container";
import { CtaLink } from "@/components/ui/cta-link";
import { buttonClasses } from "@/components/ui/button-styles";
import { BrowserFrame } from "@/components/ui/frames";
import { Highlight } from "@/components/ui/highlight";
import { HERO } from "@/content/home";
import { screen } from "@/content/screens";

/** One promise, one button, one real screen cut by the edge of the first screen. */
export function Hero() {
  const [first, second] = HERO.lines;
  return (
    <section aria-labelledby="titolo-principale" className="hero-wash overflow-hidden">
      <Container className="flex flex-col items-center pt-14 text-center sm:pt-20">
        <h1
          id="titolo-principale"
          className="animate-rise-in text-balance text-3xl font-extrabold tracking-title text-fg sm:text-4xl lg:text-5xl"
        >
          <span className="block">{first}</span>{" "}
          <Highlight className="block">{second}</Highlight>
          <span className="sr-only"> {HERO.topic}</span>
        </h1>
        <p className="mt-6 max-w-xl animate-rise-in text-pretty text-lg text-fg-muted [animation-delay:120ms]">{HERO.subtitle}</p>
        <div className="mt-9 flex animate-rise-in flex-col gap-3 [animation-delay:240ms] sm:flex-row">
          <CtaLink />
          <a href="#video" className={buttonClasses({ variant: "secondary", size: "lg" })}>
            {HERO.secondaryCta}
          </a>
        </div>

        <div className="fade-bottom mt-14 max-h-[22rem] w-full max-w-5xl animate-rise-in overflow-hidden px-1 pt-1 [animation-delay:360ms] sm:max-h-[28rem]">
          <BrowserFrame
            screen={screen("laptop-home")}
            alt={HERO.imageAlt}
            sizes="(min-width: 1024px) 1024px, 100vw"
            priority
          />
        </div>
      </Container>
    </section>
  );
}
