import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TOPICS } from "@/content/features";
import { GUIDES } from "@/content/guides";
import { expectNoA11yViolations } from "@/test/a11y";
import { SiteHeader } from "./site-header";

const navigation = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

const desktopNav = () => screen.getByRole("navigation", { name: /^Principale$/ });

describe("SiteHeader", () => {
  beforeEach(() => {
    navigation.pathname = "/";
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<SiteHeader />);
    await expectNoA11yViolations(container);
  });

  it("has no accessibility violations with a menu open", async () => {
    const user = userEvent.setup();
    const { container } = render(<SiteHeader />);
    await user.click(within(desktopNav()).getByRole("button", { name: "Funzionalità" }));
    await expectNoA11yViolations(container);
  });

  it("unfolds every topic of the site from the Funzionalità menu", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const trigger = within(desktopNav()).getByRole("button", { name: "Funzionalità" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const panel = within(desktopNav()).getByRole("group", { name: "Funzionalità" });
    for (const topic of TOPICS) {
      expect(within(panel).getByRole("link", { name: new RegExp(`^${topic.name}`) })).toHaveAttribute("href", `/funzionalita#${topic.id}`);
    }
    expect(within(panel).getByRole("link", { name: "Tutte le funzionalità" })).toHaveAttribute("href", "/funzionalita");
  });

  it("lists the plans in the Prezzi menu and the guides in the Guide menu", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    await user.click(within(desktopNav()).getByRole("button", { name: "Prezzi" }));
    expect(within(desktopNav()).getByRole("link", { name: /^Piano Società/ })).toHaveAttribute("href", "/prezzi#piano-societa");

    await user.click(within(desktopNav()).getByRole("button", { name: "Guide" }));
    for (const guide of GUIDES) {
      expect(within(desktopNav()).getByRole("link", { name: guide.title })).toHaveAttribute("href", `/guide/${guide.slug}`);
    }
  });

  it("keeps one menu open at a time", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const nav = within(desktopNav());
    await user.click(nav.getByRole("button", { name: "Funzionalità" }));
    await user.click(nav.getByRole("button", { name: "Guide" }));
    expect(nav.getByRole("button", { name: "Funzionalità" })).toHaveAttribute("aria-expanded", "false");
    expect(nav.getByRole("button", { name: "Guide" })).toHaveAttribute("aria-expanded", "true");
  });

  it("closes the menu with Escape and gives the focus back to its button", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const trigger = within(desktopNav()).getByRole("button", { name: "Funzionalità" });
    await user.click(trigger);
    const first = within(desktopNav()).getByRole("link", { name: /^Persone e documenti/ });
    first.focus();

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("marks the current page for assistive technology inside the open menu", async () => {
    navigation.pathname = "/guide/convocazioni-pallavolo";
    const user = userEvent.setup();
    render(<SiteHeader />);
    await user.click(within(desktopNav()).getByRole("button", { name: "Guide" }));
    const current = within(desktopNav()).getAllByRole("link", { current: "page" });
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("href", "/guide/convocazioni-pallavolo");
  });

  it("sends the sign-up button to the registration of the app", () => {
    render(<SiteHeader />);
    const [signup] = screen.getAllByRole("link", { name: "Crea la tua società" });
    expect(signup).toHaveAttribute("href", "http://localhost:3000/registrazione");
  });

  it("opens the phone menu with the button, and closes it with Escape", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const toggle = screen.getByRole("button", { name: "Apri il menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Chiudi il menu" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: "Principale, da telefono" })).toBeVisible();

    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Apri il menu" })).toHaveAttribute("aria-expanded", "false");
  });
});
