import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "@/test/a11y";
import { json, problem, renderWithProviders, stubApi } from "@/test/stub-api";
import { OwnAccessSwitch } from "./own-access-switch";

const auth = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({ status: "authenticated", me: { permissions: auth.permissions, roles: ["GENITORE"] } }),
}));

const PATH = "/members/m-anna/own-access";
const show = () => renderWithProviders(<OwnAccessSwitch memberId="m-anna" childName="Anna Conti" />);

beforeEach(() => {
  auth.permissions = ["ownAccess:manage"];
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("OwnAccessSwitch", () => {
  it("lets the parent allow the sign-in of a child between 14 and 17", async () => {
    const api = stubApi({
      [`GET ${PATH}`]: () => json(200, { eligible: true, allowed: false }),
      [`PUT ${PATH}`]: () => json(200, { eligible: true, allowed: true }),
    });
    const { container } = show();
    const control = await screen.findByRole("switch", { name: "Anna Conti può avere un proprio accesso" });
    expect(control).not.toBeChecked();
    await expectNoA11yViolations(container);
    await userEvent.click(control);
    await waitFor(() => expect(control).toBeEnabled());
    expect(control).toBeChecked();
    expect(api.calls.find((call) => call.method === "PUT")?.body).toEqual({ allowed: true });
  });

  it("goes back and says why when the server refuses", async () => {
    stubApi({ [`GET ${PATH}`]: () => json(200, { eligible: true, allowed: false }), [`PUT ${PATH}`]: () => problem(422, "own_access_age") });
    show();
    const control = await screen.findByRole("switch");
    await userEvent.click(control);
    expect(await screen.findByText("Il permesso vale solo tra i 14 e i 17 anni.")).toBeInTheDocument();
    expect(control).not.toBeChecked();
  });

  it("shows nothing at other ages, nor to who is not a parent", async () => {
    const api = stubApi({ [`GET ${PATH}`]: () => json(200, { eligible: false, allowed: false }) });
    const { unmount } = show();
    await waitFor(() => expect(api.count(`GET ${PATH}`)).toBe(1));
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    unmount();
    auth.permissions = [];
    show();
    expect(api.count(`GET ${PATH}`)).toBe(1);
  });
});
