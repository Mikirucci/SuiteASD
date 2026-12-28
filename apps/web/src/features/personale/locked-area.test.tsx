import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "@/test/a11y";
import { LEGAL_PAGES } from "../legal/test-support";
import { mockApi, problem, renderScreen } from "../tesserati/test-support";
import { LockedArea } from "./locked-area";

const mocks = vi.hoisted(() => ({
  signedUpAs: { current: "ATLETA" },
  search: { current: "" },
  adoptSession: vi.fn<(session: unknown) => Promise<void>>(),
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mocks.search.current),
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/area-personale",
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({
    status: "authenticated",
    me: { user: { firstName: "Sara", lastName: "Conti" }, society: null, signedUpAs: mocks.signedUpAs.current, roles: [] },
    adoptSession: mocks.adoptSession,
    logout: vi.fn(),
  }),
}));

const CODE = "Ab3_dE-9fGhIjKl";
const INFO = { society: { name: "Aquile Volley" }, team: { name: "Under 16", category: "U16" } };
const SESSION = { accessToken: "a", refreshToken: "r" };

beforeEach(() => {
  mocks.signedUpAs.current = "ATLETA";
  mocks.search.current = "";
  mocks.adoptSession.mockReset();
  mocks.adoptSession.mockResolvedValue(undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function open(extra: Parameters<typeof mockApi>[0] = {}) {
  const api = mockApi({ [`GET /join/${CODE}`]: () => ({ body: INFO }), "GET /legal/pages": () => ({ body: LEGAL_PAGES }), ...extra });
  return { api, view: renderScreen(<LockedArea />) };
}

async function typeCode(text: string) {
  await userEvent.type(screen.getByLabelText(/^Codice o link della società/), text);
  await userEvent.click(screen.getByRole("button", { name: "Continua" }));
}

const unlock = () => userEvent.click(screen.getByRole("button", { name: "Sblocca la mia area" }));
const confirmPrivacy = async () => userEvent.click(await screen.findByRole("checkbox", { name: /Ho letto l'informativa privacy/ }));

const INVITATION = { society: { name: "Aquile Volley" }, role: "ALLENATORE", maskedEmail: null };

describe("LockedArea for a collaborator", () => {
  beforeEach(() => {
    mocks.signedUpAs.current = "ALLENATORE";
  });

  it("closes the sections of the administration", async () => {
    const { view } = open();
    const locked = screen.getByRole("list", { name: "Sezioni bloccate" });
    expect(within(locked).getByText("Attività sportiva")).toBeInTheDocument();
    expect(within(locked).queryByText("Documenti")).not.toBeInTheDocument();
    await expectNoA11yViolations(view.container);
  });

  it("reads a bare code as an invitation and joins with its role after the privacy notice", async () => {
    const { api, view } = open({
      [`GET /invitations/${CODE}`]: () => ({ body: INVITATION }),
      "POST /me/society-link/invitation": () => ({ body: SESSION }),
    });
    await typeCode(CODE);
    expect(await screen.findByText("Invito come allenatore.")).toBeInTheDocument();
    await unlock();
    expect(await screen.findByText(/Conferma di aver letto l'informativa privacy/)).toBeInTheDocument();
    expect(api.calls.some((call) => call.method === "POST")).toBe(false);
    await expectNoA11yViolations(view.container);
    await confirmPrivacy();
    await unlock();
    await waitFor(() => expect(mocks.adoptSession).toHaveBeenCalledWith(SESSION));
    expect(api.calls.find((call) => call.method === "POST")?.body).toEqual({ token: CODE, privacyVersion: expect.any(String) });
  });

  it("says when the invitation is for another role than the one typed at sign-up", async () => {
    open({ [`GET /invitations/${CODE}`]: () => ({ body: { ...INVITATION, role: "STAFF" } }) });
    await typeCode(`https://app.example.it/invito/${CODE}`);
    expect(await screen.findByText(/Ti sei registrato come allenatore, ma l'invito è come staff/)).toBeInTheDocument();
  });

  it("says when the invitation is for another email", async () => {
    open({
      [`GET /invitations/${CODE}`]: () => ({ body: INVITATION }),
      "POST /me/society-link/invitation": () => problem(422, "invitation_email_mismatch"),
    });
    await typeCode(CODE);
    await confirmPrivacy();
    await unlock();
    expect(await screen.findByText(/Questo invito è per un'altra email/)).toBeInTheDocument();
  });

  it("tries the code as an enrolment code when no invitation has it", async () => {
    open({ [`GET /invitations/${CODE}`]: () => problem(404, "not_found") });
    await typeCode(CODE);
    expect(await screen.findByRole("heading", { level: 3, name: "Aquile Volley" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sblocca la mia area" })).toBeInTheDocument();
  });
});

describe("LockedArea", () => {
  it("shows the dashboard with every section closed and asks nothing about any society", async () => {
    const { api, view } = open();
    expect(screen.getByRole("heading", { level: 1, name: "Ciao Sara" })).toBeInTheDocument();
    expect(screen.getByText("Il tuo account non è ancora collegato a una società.")).toBeInTheDocument();
    const locked = screen.getByRole("list", { name: "Sezioni bloccate" });
    expect(within(locked).getByText("Documenti")).toBeInTheDocument();
    expect(within(locked).queryAllByRole("link")).toHaveLength(0);
    expect(api.calls).toHaveLength(0);
    await expectNoA11yViolations(view.container);
  });

  it("refuses text that is not a code without calling the server", async () => {
    const { api } = open();
    await typeCode("ciao");
    expect(await screen.findByText(/Non è un codice di SuiteASD/)).toBeInTheDocument();
    expect(api.calls).toHaveLength(0);
  });

  it("says when the code does not exist and lets the person try another", async () => {
    open({ [`GET /join/${CODE}`]: () => problem(404, "not_found"), [`GET /invitations/${CODE}`]: () => problem(404, "not_found") });
    await typeCode(CODE);
    expect(await screen.findByText(/Questo codice non esiste/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Prova con un altro codice" }));
    expect(screen.getByLabelText(/^Codice o link della società/)).toBeInTheDocument();
  });

  it("links an athlete with the link of the society and opens the session inside it", async () => {
    const { api } = open({ "POST /me/society-link": () => ({ body: SESSION }) });
    await typeCode(`https://app.example.it/iscrizione/${CODE}`);
    expect(await screen.findByRole("heading", { level: 3, name: "Aquile Volley" })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/^Data di nascita/), "1998-04-12");
    await confirmPrivacy();
    await unlock();
    await waitFor(() => expect(mocks.adoptSession).toHaveBeenCalledWith(SESSION));
    expect(api.calls.find((call) => call.method === "POST")?.body).toEqual({
      code: CODE,
      kind: "ATLETA",
      relation: "MADRE",
      privacyVersion: expect.any(String),
      athlete: { birthDate: "1998-04-12" },
    });
  });

  it("asks a parent for the child and the declaration", async () => {
    mocks.signedUpAs.current = "GENITORE";
    const { api } = open({ "POST /me/society-link": () => ({ body: SESSION }) });
    await typeCode(CODE);
    await userEvent.type(await screen.findByLabelText(/^Nome dell'atleta/), "Anna");
    await userEvent.type(screen.getByLabelText(/^Cognome dell'atleta/), "Conti");
    await userEvent.type(screen.getByLabelText(/^Data di nascita/), "2016-04-12");
    await confirmPrivacy();
    await unlock();
    expect(api.calls.some((call) => call.method === "POST")).toBe(false);
    await userEvent.click(screen.getByRole("checkbox", { name: /responsabilità genitoriale/ }));
    await unlock();
    await waitFor(() => expect(mocks.adoptSession).toHaveBeenCalled());
    expect(api.calls.find((call) => call.method === "POST")?.body).toMatchObject({
      kind: "GENITORE",
      guardianDeclaration: true,
      athlete: { firstName: "Anna", lastName: "Conti", birthDate: "2016-04-12" },
    });
  });

  it("does not send a minor who says to be the athlete", async () => {
    const { api } = open();
    await typeCode(CODE);
    await userEvent.type(await screen.findByLabelText(/^Data di nascita/), "2016-04-12");
    await confirmPrivacy();
    await unlock();
    expect(await screen.findByText(/lo iscrive un genitore o un tutore dal proprio account/)).toBeInTheDocument();
    expect(api.calls.some((call) => call.method === "POST")).toBe(false);
  });

  it("starts from the code of a link opened while signed in", async () => {
    mocks.search.current = `codice=${CODE}`;
    open();
    expect(await screen.findByRole("heading", { level: 3, name: "Aquile Volley" })).toBeInTheDocument();
  });
});
