import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "@/test/a11y";
import { ImportGuidePage } from "./import-guide-page";

describe("ImportGuidePage", () => {
  it("shows the three required columns and offers the template", async () => {
    const { container } = render(<ImportGuidePage />);

    const table = screen.getByRole("table", { name: "Colonne riconosciute" });
    expect(within(table).getAllByText("(obbligatoria)")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Scarica il modello" })).toBeEnabled();
    await expectNoA11yViolations(container);
  });
});
