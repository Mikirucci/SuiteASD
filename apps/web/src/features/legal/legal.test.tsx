import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "@/test/a11y";
import { json, page, problem, renderWithProviders, stubApi } from "@/test/stub-api";
import { AcceptanceRegister } from "./acceptance-register";
import type { Acceptance, LegalPage, PendingDocument } from "./api";
import { LegalPageView } from "./legal-page";
import { PendingLegalBanner } from "./pending-banner";
import { LEGAL_PAGES } from "./test-support";

const auth = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({ status: "authenticated", me: { permissions: auth.permissions, roles: ["ADMIN"] } }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

beforeEach(() => {
  auth.permissions = ["legal:acceptOwn", "legal:registerRead"];
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const PRIVACY: LegalPage = {
  slug: "privacy",
  title: "Informativa privacy",
  version: "1.1",
  publishedOn: "2026-12-12",
  requirement: "ACKNOWLEDGE",
  current: true,
  body: "Data da **Aquile Volley**.\n\n# Parte comune\n\n## 1. Chi è il titolare\n\nLeggi [i fornitori](/sub-responsabili).\n\n| Nome | Dove |\n| --- | --- |\n| Token | Browser |\n\n<script>alert(1)</script>",
};
const VERSIONS = [
  { version: "1.1", publishedOn: "2026-12-12", current: true },
  { version: "1.0", publishedOn: "2026-11-30", current: false },
];

describe("LegalPageView", () => {
  it("shows the text of the society of the link, with headings under the title, tables and older versions", async () => {
    const api = stubApi({ "GET /legal/pages/privacy": () => json(200, PRIVACY), "GET /legal/pages/privacy/versions": () => json(200, VERSIONS) });
    const { container } = renderWithProviders(<LegalPageView slug="privacy" context={{ join: "CODICE" }} />);

    expect(await screen.findByRole("heading", { level: 1, name: "Informativa privacy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Parte comune" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "1. Chi è il titolare" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "i fornitori" })).toHaveAttribute("href", "/sub-responsabili");
    expect(screen.getByRole("cell", { name: "Browser" })).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
    expect(await screen.findByRole("link", { name: /Versione 1\.0/ })).toHaveAttribute("href", "/privacy?versione=1.0");
    expect(api.calls.find((call) => call.path === "/legal/pages/privacy")?.query.get("join")).toBe("CODICE");
    await expectNoA11yViolations(container);
  });

  it("says when the version on screen is no longer in force", async () => {
    stubApi({
      "GET /legal/pages/privacy": () => json(200, { ...PRIVACY, version: "1.0", current: false }),
      "GET /legal/pages/privacy/versions": () => json(200, VERSIONS),
    });
    renderWithProviders(<LegalPageView slug="privacy" version="1.0" />);
    expect(await screen.findByText(/versione precedente, che non è più in vigore/)).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /Versione 1\.1.*in vigore/ })).toHaveAttribute("href", "/privacy");
  });

  it("explains a version that does not exist, and offers a retry when the server fails", async () => {
    stubApi({ "GET /legal/pages/privacy": () => problem(404, "legal_page_not_found") });
    const { unmount } = renderWithProviders(<LegalPageView slug="privacy" version="9.9" />);
    expect(await screen.findByRole("heading", { name: "Testo non trovato" })).toBeInTheDocument();
    unmount();

    stubApi({ "GET /legal/pages/privacy": () => problem(500, "internal") });
    renderWithProviders(<LegalPageView slug="privacy" />);
    expect(within(await screen.findByRole("alert")).getByRole("button")).toBeInTheDocument();
  });
});

const TERMS: PendingDocument = { slug: "termini", title: "Termini di servizio", version: "1.1", requirement: "ACCEPT" };
const NOTICE: PendingDocument = { slug: "privacy-gestore", title: "Privacy del gestore", version: "1.1", requirement: "ACKNOWLEDGE" };

describe("PendingLegalBanner", () => {
  it("shows nothing when there is nothing to confirm", async () => {
    const api = stubApi({ "GET /legal/acceptances/pending": () => json(200, []) });
    renderWithProviders(<PendingLegalBanner />);
    await waitFor(() => expect(api.count("GET /legal/acceptances/pending")).toBe(1));
    expect(screen.queryByRole("region", { name: "Testi legali da confermare" })).not.toBeInTheDocument();
  });

  it("registers the versions on screen only when every box is ticked, then goes away", async () => {
    let pending = [TERMS, NOTICE];
    const api = stubApi({
      "GET /legal/acceptances/pending": () => json(200, pending),
      "POST /legal/acceptances": () => {
        pending = [];
        return json(201, []);
      },
    });
    renderWithProviders(<PendingLegalBanner />);
    await userEvent.click(await screen.findByRole("button", { name: "Leggi e conferma" }));
    const dialog = screen.getByRole("dialog", { name: "Testi da confermare" });
    await expectNoA11yViolations(dialog);

    await userEvent.click(within(dialog).getByRole("checkbox", { name: /Accetto per la società.*versione 1\.1/ }));
    await userEvent.click(within(dialog).getByRole("checkbox", { name: /Ho letto/ }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Conferma" }));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Spunta tutte le caselle");
    expect(api.count("POST /legal/acceptances")).toBe(0);

    await userEvent.click(within(dialog).getByRole("checkbox", { name: /punto 13/ }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Conferma" }));
    await waitFor(() => expect(screen.queryByRole("region", { name: "Testi legali da confermare" })).not.toBeInTheDocument());
    expect(api.calls.find((call) => call.method === "POST")?.body).toEqual({
      documents: [
        { slug: "termini", version: "1.1" },
        { slug: "privacy-gestore", version: "1.1" },
      ],
      specificClausesApproved: true,
    });
  });

  it("asks only to have read the notice to who does not sign contracts", async () => {
    const api = stubApi({
      "GET /legal/acceptances/pending": () => json(200, [{ ...NOTICE, slug: "privacy", title: "Informativa privacy" }]),
      "POST /legal/acceptances": () => problem(409, "legal_version_outdated"),
    });
    renderWithProviders(<PendingLegalBanner />);
    await userEvent.click(await screen.findByRole("button", { name: "Leggi e conferma" }));
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "Conferma" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("è uscita una versione nuova dei testi");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(api.calls.find((call) => call.method === "POST")?.body).toMatchObject({ specificClausesApproved: false });
  });
});

describe("AcceptanceRegister", () => {
  const ENTRY: Acceptance = {
    id: "a1",
    userId: "u1",
    userName: "Rita Bianchi",
    kind: "CONTRACT_ACCEPTED",
    documentSlug: "termini",
    documentVersion: "1.0",
    onBehalfOfMemberId: null,
    specificClauses: true,
    ipAddress: "203.0.113.7",
    acceptedAt: "2026-12-20T10:00:00Z",
    revokedAt: null,
  };

  it("says who accepted what, which version and from where", async () => {
    stubApi({ "GET /legal/acceptances": () => json(200, page([ENTRY, { ...ENTRY, id: "a2", userName: null }])), "GET /legal/pages": () => json(200, LEGAL_PAGES) });
    const { container } = renderWithProviders(<AcceptanceRegister />);
    const list = await screen.findByRole("list", { name: "Accettazioni" });
    await waitFor(() => expect(list).toHaveTextContent("Testo accettato · Termini di servizio, versione 1.0 · clausole specifiche approvate"));
    expect(list).toHaveTextContent("Rita Bianchi");
    expect(list).toHaveTextContent("Persona rimossa");
    expect(list).toHaveTextContent("IP 203.0.113.7");
    await expectNoA11yViolations(container);
  });

  it("is not there for who may not read it", () => {
    auth.permissions = [];
    const api = stubApi({});
    renderWithProviders(<AcceptanceRegister />);
    expect(screen.queryByRole("heading", { name: "Registro delle accettazioni" })).not.toBeInTheDocument();
    expect(api.count("GET /legal/acceptances")).toBe(0);
  });
});
