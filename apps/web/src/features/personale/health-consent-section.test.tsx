import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "@/test/a11y";
import { json, renderWithProviders, stubApi } from "@/test/stub-api";
import { LEGAL_PAGES } from "../legal/test-support";
import { HealthConsentSection } from "./health-consent-section";

const auth = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({ status: "authenticated", me: { permissions: auth.permissions, roles: ["GENITORE"] } }),
}));

const PATH = "/members/m-anna/health-consent";
const NAME = "Consenso per il certificato medico di Anna Conti";
const show = () => renderWithProviders(<HealthConsentSection memberId="m-anna" ownerName="Anna Conti" />);
const consent = (given: boolean, canDecide = true) => json(200, { given, givenAt: given ? "2026-12-30T10:00:00Z" : null, canDecide });
const version = LEGAL_PAGES.find((page) => page.slug === "privacy")?.version;

beforeEach(() => {
  auth.permissions = ["healthConsent:give"];
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HealthConsentSection", () => {
  it("gives the consent with the version of the notice in force, then withdraws it", async () => {
    let given = false;
    const api = stubApi({
      "GET /legal/pages": () => json(200, LEGAL_PAGES),
      [`GET ${PATH}`]: () => consent(given),
      [`PUT ${PATH}`]: () => consent((given = !given)),
    });
    const { container } = show();
    const control = await screen.findByRole("switch", { name: NAME });
    await waitFor(() => expect(control).toBeEnabled());
    await expectNoA11yViolations(container);

    await userEvent.click(control);
    await waitFor(() => expect(control).toBeChecked());
    await waitFor(() => expect(control).toBeEnabled());
    await userEvent.click(control);
    await waitFor(() => expect(control).not.toBeChecked());

    const bodies = api.calls.filter((call) => call.method === "PUT").map((call) => call.body);
    expect(bodies).toEqual([{ given: true, privacyVersion: version }, { given: false }]);
  });

  it("shows nothing to who cannot decide", async () => {
    const api = stubApi({ "GET /legal/pages": () => json(200, LEGAL_PAGES), [`GET ${PATH}`]: () => consent(true, false) });
    show();
    await waitFor(() => expect(api.count(`GET ${PATH}`)).toBe(1));
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });
});
