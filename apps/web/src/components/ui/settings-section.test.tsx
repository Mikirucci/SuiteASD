import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "@/test/a11y";
import { SettingsSection } from "./settings-section";

describe("SettingsSection", () => {
  it("is a region named after its title, with its description and its action", async () => {
    const { container } = render(
      <SettingsSection title="Contatti di emergenza" description="Chi chiamare in caso di bisogno." action={<button type="button">Aggiungi</button>}>
        <p>Paola Conti</p>
      </SettingsSection>,
    );
    const section = screen.getByRole("region", { name: "Contatti di emergenza" });
    expect(within(section).getByRole("heading", { level: 2, name: "Contatti di emergenza" })).toBeInTheDocument();
    expect(within(section).getByText("Chi chiamare in caso di bisogno.")).toBeInTheDocument();
    expect(within(section).getByRole("button", { name: "Aggiungi" })).toBeInTheDocument();
    expect(within(section).getByText("Paola Conti")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("takes another accessible name when the title does not say whose data it is", () => {
    render(
      <SettingsSection title="Contatti di emergenza" label="Contatti di emergenza di Anna Conti">
        <p>Paola Conti</p>
      </SettingsSection>,
    );
    expect(screen.getByRole("region", { name: "Contatti di emergenza di Anna Conti" })).toBeInTheDocument();
  });
});
