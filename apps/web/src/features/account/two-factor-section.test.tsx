import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { json, problem, renderWithProviders, stubApi } from "@/test/stub-api";
import { TwoFactorSection } from "./two-factor-section";

const auth = vi.hoisted(() => ({
  refresh: vi.fn(),
  user: { email: "rita@aquilevolley.it", twoFactorEnabled: false, twoFactorRequired: true, twoFactorGraceEndsAt: "2099-12-11T10:00:00Z" as string | null },
}));
vi.mock("@/features/auth/auth-provider", () => ({ useAuth: () => ({ me: { user: auth.user }, refresh: auth.refresh }) }));

const SENT = () => json(200, { challengeToken: "ch-9", expiresAt: "2099-01-01T10:00:00Z" });

beforeEach(() => {
  auth.refresh.mockReset();
  auth.refresh.mockResolvedValue(undefined);
  auth.user = { email: "rita@aquilevolley.it", twoFactorEnabled: false, twoFactorRequired: true, twoFactorGraceEndsAt: "2099-12-11T10:00:00Z" };
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("TwoFactorSection", () => {
  it("tells an administrator it is required and by when", () => {
    renderWithProviders(<TwoFactorSection />);
    expect(screen.getByText("Non attiva")).toBeInTheDocument();
    expect(screen.getByText(/attivala entro il 11 dic 2099/)).toBeInTheDocument();
  });

  async function openAndSendTheCode(button: string) {
    await userEvent.click(screen.getByRole("button", { name: button }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Invia il codice" }));
    expect(await within(dialog).findByText(/Abbiamo mandato un codice a rita@aquilevolley.it/)).toBeInTheDocument();
    return dialog;
  }

  it("turns it on with the code sent by email", async () => {
    const { calls } = stubApi({ "POST /auth/2fa/code": SENT, "POST /auth/2fa/enable": () => new Response(null, { status: 204 }) });
    renderWithProviders(<TwoFactorSection />);

    const dialog = await openAndSendTheCode("Attiva");
    await userEvent.type(within(dialog).getByLabelText(/^Codice ricevuto/), "123456");
    await userEvent.click(within(dialog).getByRole("button", { name: "Conferma e attiva" }));

    await waitFor(() => expect(auth.refresh).toHaveBeenCalled());
    expect(calls.find((call) => call.path === "/auth/2fa/enable")?.body).toEqual({ challengeToken: "ch-9", code: "123456" });
  });

  it("keeps the dialog open and says so when the code is wrong", async () => {
    stubApi({ "POST /auth/2fa/code": SENT, "POST /auth/2fa/enable": () => problem(422, "invalid_two_factor_code") });
    renderWithProviders(<TwoFactorSection />);

    const dialog = await openAndSendTheCode("Attiva");
    await userEvent.type(within(dialog).getByLabelText(/^Codice ricevuto/), "000000");
    await userEvent.click(within(dialog).getByRole("button", { name: "Conferma e attiva" }));

    expect(await within(dialog).findByText(/Codice non corretto/)).toBeInTheDocument();
    expect(auth.refresh).not.toHaveBeenCalled();
  });

  it("turns it off with the password and a code", async () => {
    auth.user = { email: "rita@aquilevolley.it", twoFactorEnabled: true, twoFactorRequired: false, twoFactorGraceEndsAt: null };
    const { calls } = stubApi({ "POST /auth/2fa/code": SENT, "POST /auth/2fa/disable": () => new Response(null, { status: 204 }) });
    renderWithProviders(<TwoFactorSection />);
    expect(screen.getByText("Attiva")).toBeInTheDocument();

    const dialog = await openAndSendTheCode("Disattiva");
    await userEvent.type(within(dialog).getByLabelText(/^Password/), "una-password-valida");
    await userEvent.type(within(dialog).getByLabelText(/^Codice ricevuto/), "123456");
    await userEvent.click(within(dialog).getByRole("button", { name: "Disattiva" }));

    await waitFor(() => expect(auth.refresh).toHaveBeenCalled());
    expect(calls.find((call) => call.path === "/auth/2fa/disable")?.body).toEqual({
      password: "una-password-valida",
      challengeToken: "ch-9",
      code: "123456",
    });
  });
});
