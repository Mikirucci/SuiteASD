import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PLANS } from "@/content/pricing";
import { expectNoA11yViolations } from "@/test/a11y";
import { PricingPlans } from "./pricing-plans";

describe("PricingPlans", () => {
  it("shows each plan with its price and the sign-up button", () => {
    render(<PricingPlans />);
    const society = screen.getByRole("region", { name: "Società" });
    expect(within(society).getByText("220 €")).toBeInTheDocument();
    expect(within(society).getByText("340 €")).toBeInTheDocument();
    expect(within(society).getByText("PROMO")).toBeInTheDocument();
    expect(within(society).getByText("all'anno")).toBeInTheDocument();
    expect(within(society).getByRole("link", { name: "Crea la tua società" })).toHaveAttribute(
      "href",
      "http://localhost:3000/registrazione",
    );

    const team = screen.getByRole("region", { name: "Squadra" });
    expect(within(team).getByText("Gratis")).toBeInTheDocument();
    expect(within(team).queryByText("all'anno")).not.toBeInTheDocument();
  });

  it("lists every feature of every plan", () => {
    render(<PricingPlans />);
    for (const feature of PLANS.flatMap((plan) => plan.features)) {
      expect(screen.getByText(feature)).toBeInTheDocument();
    }
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<PricingPlans />);
    await expectNoA11yViolations(container);
  });
});
