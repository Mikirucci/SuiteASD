import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "@/test/a11y";
import { json, problem, renderWithProviders, stubApi } from "@/test/stub-api";
import { CloseSocietySection } from "./close-society-section";
import type { Offboarding } from "./api";

const auth = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({ status: "authenticated", me: { permissions: auth.permissions, roles: ["ADMIN"] } }),
}));

const NONE: Offboarding = { requested: false, requestedAt: null, dueAt: null };
const REQUESTED: Offboarding = { requested: true, requestedAt: "2026-12-26T10:00:00Z", dueAt: "2027-01-25T10:00:00Z" };
const PATH = "/society/offboarding";

beforeEach(() => {
  auth.permissions = ["society:offboard"];
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function openDialog() {
  await userEvent.click(await screen.findByRole("button", { name: "Chiudi la società" }));
  return screen.getByRole("dialog", { name: "Chiudere la società?" });
}

describe("CloseSocietySection", () => {
  it("is only for who may close the society", () => {
    auth.permissions = ["society:write"];
    const api = stubApi({});
    renderWithProviders(<CloseSocietySection societyName="Aquile Volley" />);
    expect(screen.queryByRole("heading", { name: "Chiudi la società" })).not.toBeInTheDocument();
    expect(api.calls).toHaveLength(0);
  });

  it("asks for the export and the exact name, then shows the day of the deletion", async () => {
    const api = stubApi({ [`GET ${PATH}`]: () => json(200, NONE), [`POST ${PATH}`]: () => json(200, REQUESTED) });
    const { container } = renderWithProviders(<CloseSocietySection societyName="Aquile Volley" />);
    const dialog = await openDialog();
    const confirm = () => userEvent.click(within(dialog).getByRole("button", { name: "Chiudi la società" }));

    await userEvent.type(within(dialog).getByLabelText(/^Nome della società/), "Aquile");
    await confirm();
    expect(within(dialog).getByText("Scarica prima i dati da conservare")).toBeInTheDocument();
    expect(within(dialog).getByText("Scrivi «Aquile Volley», come compare qui")).toBeInTheDocument();
    expect(api.count(`POST ${PATH}`)).toBe(0);

    await userEvent.type(within(dialog).getByLabelText(/^Nome della società/), " Volley");
    await userEvent.click(within(dialog).getByRole("checkbox"));
    await confirm();
    expect(await screen.findByText(/25 .*2027 i dati della società vengono cancellati/)).toBeInTheDocument();
    expect(api.calls.find((call) => call.method === "POST")?.body).toEqual({ confirmName: "Aquile Volley", exportDownloaded: true });
    await expectNoA11yViolations(container);
  });

  it("says what is missing when the verification in two steps is off", async () => {
    stubApi({ [`GET ${PATH}`]: () => json(200, NONE), [`POST ${PATH}`]: () => problem(403, "two_factor_required") });
    renderWithProviders(<CloseSocietySection societyName="Aquile Volley" />);
    const dialog = await openDialog();
    await userEvent.type(within(dialog).getByLabelText(/^Nome della società/), "Aquile Volley");
    await userEvent.click(within(dialog).getByRole("checkbox"));
    await userEvent.click(within(dialog).getByRole("button", { name: "Chiudi la società" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("verifica in due passaggi");
  });

  it("lets the administrator change their mind", async () => {
    let state = REQUESTED;
    const api = stubApi({
      [`GET ${PATH}`]: () => json(200, state),
      [`DELETE ${PATH}`]: () => {
        state = NONE;
        return json(200, NONE);
      },
    });
    renderWithProviders(<CloseSocietySection societyName="Aquile Volley" />);
    await userEvent.click(await screen.findByRole("button", { name: "Annulla la chiusura" }));
    expect(await screen.findByRole("button", { name: "Chiudi la società" })).toBeInTheDocument();
    expect(api.count(`DELETE ${PATH}`)).toBe(1);
  });
});
