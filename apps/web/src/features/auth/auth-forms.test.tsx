import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api";
import { expectNoA11yViolations } from "@/test/a11y";
import { json, renderWithProviders, stubApi } from "@/test/stub-api";
import { LEGAL_PAGES } from "../legal/test-support";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

const search = vi.hoisted(() => ({ current: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(search.current) }));

const login = vi.fn();
const registerSociety = vi.fn();

vi.mock("./auth-provider", () => ({
  useAuth: () => ({ status: "unauthenticated", me: null, login, register: registerSociety, logout: vi.fn() }),
}));

function problem(status: number, code: string, errors?: Array<{ path: string; message: string }>) {
  return new ApiError(status, { type: "about:blank", title: "t", status, code, errors });
}

beforeEach(() => {
  search.current = "";
  login.mockReset();
  registerSociety.mockReset();
});

describe("LoginForm", () => {
  it("validates before calling the API", async () => {
    render(<LoginForm />);
    await userEvent.click(screen.getByRole("button", { name: "Accedi" }));
    expect(await screen.findByText("Inserisci un'email valida")).toBeInTheDocument();
    expect(screen.getByText("Inserisci la password")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("sends trimmed credentials", async () => {
    login.mockResolvedValue(undefined);
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText(/^Email/), "presidente@aquilevolley.it");
    await userEvent.type(screen.getByLabelText(/^Password/), "una-password-valida");
    await userEvent.click(screen.getByRole("button", { name: "Accedi" }));
    await waitFor(() => expect(login).toHaveBeenCalledWith({ email: "presidente@aquilevolley.it", password: "una-password-valida" }));
  });

  it("shows an Italian explanation when the credentials are wrong", async () => {
    login.mockRejectedValue(problem(401, "unauthorized"));
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText(/^Email/), "a@b.it");
    await userEvent.type(screen.getByLabelText(/^Password/), "sbagliata");
    await userEvent.click(screen.getByRole("button", { name: "Accedi" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email o password non corretta.");
  });

  async function submitWith(error: unknown) {
    login.mockRejectedValue(error);
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText(/^Email/), "a@b.it");
    await userEvent.type(screen.getByLabelText(/^Password/), "sbagliata");
    await userEvent.click(screen.getByRole("button", { name: "Accedi" }));
    return screen.findByRole("alert");
  }

  it("tells how long to wait when there are too many attempts", async () => {
    const error = new ApiError(429, { type: "about:blank", title: "t", status: 429, code: "rate_limited" }, 600);
    expect(await submitWith(error)).toHaveTextContent("Troppi tentativi, riprova tra 10 minuti.");
  });

  it("rounds a short wait up to one minute, and copes with a missing Retry-After", async () => {
    const short = new ApiError(429, { type: "about:blank", title: "t", status: 429, code: "rate_limited" }, 20);
    expect(await submitWith(short)).toHaveTextContent("Troppi tentativi, riprova tra 1 minuto.");
  });

  it("falls back to a generic wait when the server gives no Retry-After", async () => {
    expect(await submitWith(problem(429, "rate_limited"))).toHaveTextContent("Troppi tentativi, riprova tra qualche minuto.");
  });

  it("keeps the generic wording for errors that are not about the credentials", async () => {
    expect(await submitWith(problem(500, "internal"))).toHaveTextContent("Il servizio non è disponibile");
  });

  it("explains that the session ended only when the user was sent here for that reason", async () => {
    search.current = "motivo=sessione-scaduta";
    const { unmount } = render(<LoginForm />);
    expect(screen.getByRole("status")).toHaveTextContent("Sessione scaduta, accedi di nuovo.");
    unmount();
    search.current = "";
    render(<LoginForm />);
    expect(screen.queryByText("Sessione scaduta, accedi di nuovo.")).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations, with and without errors", async () => {
    const { container } = render(<LoginForm />);
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole("button", { name: "Accedi" }));
    await screen.findByText("Inserisci la password");
    await expectNoA11yViolations(container);
  });
});

describe("RegisterForm", () => {
  beforeEach(() => {
    stubApi({ "GET /legal/pages": () => json(200, LEGAL_PAGES) });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const contractBox = () => screen.findByRole("checkbox", { name: /poteri per registrare Aquile Volley.*versione 1\.0.*versione 1\.1/ });
  const clausesBox = () => screen.getByRole("checkbox", { name: /clausole indicate al punto 13/ });

  async function acceptTexts() {
    await userEvent.click(await contractBox());
    await userEvent.click(clausesBox());
  }

  async function fillSociety() {
    await userEvent.type(screen.getByLabelText(/^Nome della società/), "Aquile Volley");
    await userEvent.click(screen.getByRole("button", { name: "Continua" }));
    await screen.findByRole("heading", { level: 2, name: "Il tuo accesso" });
  }

  async function fillAccess(overrides: { email?: string; confirm?: string } = {}) {
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Michele");
    await userEvent.type(screen.getByLabelText(/^Cognome/), "Rucci");
    await userEvent.type(screen.getByLabelText(/^Email/), overrides.email ?? "presidente@aquilevolley.it");
    await userEvent.type(screen.getByLabelText(/^Password/), "una-password-valida");
    await userEvent.type(screen.getByLabelText(/^Ripeti la password/), overrides.confirm ?? "una-password-valida");
  }

  async function fillValid(overrides: { email?: string; confirm?: string } = {}) {
    await fillSociety();
    await fillAccess(overrides);
    await acceptTexts();
  }

  it("starts with the society only, with the progress and what happens next", () => {
    renderWithProviders(<RegisterForm />);
    expect(screen.getByText("Passo 1 di 2")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "La tua società" })).toBeInTheDocument();
    const steps = within(screen.getByRole("list", { name: "Passi del modulo" })).getAllByRole("listitem");
    expect(steps).toHaveLength(2);
    expect(steps[0]).toHaveAttribute("aria-current", "step");
    expect(screen.getByLabelText(/^Nome della società/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Email/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Password/)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Cosa succede dopo" })).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Cosa succede dopo" })).getAllByRole("listitem")).toHaveLength(3);
  });

  it("validates the society before moving on", async () => {
    renderWithProviders(<RegisterForm />);
    await userEvent.click(screen.getByRole("button", { name: "Continua" }));
    expect(await screen.findByText("Il nome della società deve avere almeno 2 caratteri")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Nome della società/)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Passo 1 di 2")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("moves on with the Enter key and puts the focus on the new step", async () => {
    renderWithProviders(<RegisterForm />);
    await userEvent.type(screen.getByLabelText(/^Nome della società/), "Aquile Volley{Enter}");
    const heading = await screen.findByRole("heading", { level: 2, name: "Il tuo accesso" });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByText("Passo 2 di 2")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("keeps what was typed when going back and forth", async () => {
    renderWithProviders(<RegisterForm />);
    await fillSociety();
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Michele");
    await userEvent.click(screen.getByRole("button", { name: "Indietro" }));
    const heading = await screen.findByRole("heading", { level: 2, name: "La tua società" });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByLabelText(/^Nome della società/)).toHaveValue("Aquile Volley");
    await userEvent.click(screen.getByRole("button", { name: "Continua" }));
    expect(await screen.findByRole("textbox", { name: "Nome" })).toHaveValue("Michele");
  });

  it("rejects short passwords and mismatching confirmation without calling the API", async () => {
    renderWithProviders(<RegisterForm />);
    await fillSociety();
    await userEvent.type(screen.getByLabelText(/^Password/), "corta");
    await userEvent.type(screen.getByLabelText(/^Ripeti la password/), "diversa");
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    expect(await screen.findByText("La password deve avere almeno 8 caratteri")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("asks for the name and the email on the access step", async () => {
    renderWithProviders(<RegisterForm />);
    await fillSociety();
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    expect(await screen.findByText("Inserisci il nome")).toBeInTheDocument();
    expect(screen.getByText("Inserisci il cognome")).toBeInTheDocument();
    expect(screen.getByText("Inserisci un'email valida")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("shows a mismatch message when the confirmation differs", async () => {
    renderWithProviders(<RegisterForm />);
    await fillValid({ confirm: "un-altra-password" });
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    expect(await screen.findByText("Le password non coincidono")).toBeInTheDocument();
  });

  it("maps the form to the API payload", async () => {
    registerSociety.mockResolvedValue(undefined);
    renderWithProviders(<RegisterForm />);
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    await waitFor(() =>
      expect(registerSociety).toHaveBeenCalledWith({
        societyName: "Aquile Volley",
        admin: { email: "presidente@aquilevolley.it", password: "una-password-valida", firstName: "Michele", lastName: "Rucci" },
        legal: { termsVersion: "1.0", dpaVersion: "1.1", operatorPrivacyVersion: "1.3", specificClausesApproved: true },
      }),
    );
  });

  it("needs both confirmations, and links the texts in another tab", async () => {
    renderWithProviders(<RegisterForm />);
    await fillSociety();
    await fillAccess();
    for (const [name, href] of [
      [/^Termini di servizio/, "/termini"],
      [/^Accordo di trattamento/, "/accordo-trattamento"],
      [/^Privacy del Gestore/, "/privacy-gestore"],
    ] as const) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
    }
    await userEvent.click(await contractBox());
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    expect(await screen.findByText("Approva le clausole indicate al punto 13 dei Termini")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("asks to accept again when a new version came out meanwhile", async () => {
    registerSociety.mockRejectedValue(problem(409, "legal_version_outdated"));
    renderWithProviders(<RegisterForm />);
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("è uscita una versione nuova dei testi");
    expect(await contractBox()).not.toBeChecked();
    expect(clausesBox()).not.toBeChecked();
  });

  it("does not register while the versions of the texts are unknown", async () => {
    stubApi({});
    renderWithProviders(<RegisterForm />);
    await fillSociety();
    await fillAccess();
    await userEvent.click(screen.getByRole("checkbox", { name: /poteri per registrare/ }));
    await userEvent.click(clausesBox());
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Non riusciamo a caricare i testi da confermare");
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("reports an already registered email on the email field", async () => {
    registerSociety.mockRejectedValue(problem(409, "email_taken"));
    renderWithProviders(<RegisterForm />);
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    expect(await screen.findByText(/Esiste già un account/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/)).toHaveAttribute("aria-invalid", "true");
  });

  it("maps server validation paths (admin.password) to the matching field", async () => {
    registerSociety.mockRejectedValue(problem(422, "validation_failed", [{ path: "admin.password", message: "Too weak" }]));
    renderWithProviders(<RegisterForm />);
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    await waitFor(() => expect(screen.getByLabelText(/^Password/)).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByRole("alert")).toHaveTextContent("Alcuni dati non sono validi");
  });

  it("sends the user back to the society step when the server rejects the society name", async () => {
    registerSociety.mockRejectedValue(problem(422, "validation_failed", [{ path: "societyName", message: "Too long" }]));
    renderWithProviders(<RegisterForm />);
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    const field = await screen.findByLabelText(/^Nome della società/);
    expect(field).toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(field).toHaveFocus());
    expect(screen.getByText("Passo 1 di 2")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Alcuni dati non sono validi");
    await userEvent.click(screen.getByRole("button", { name: "Continua" }));
    expect(await screen.findByRole("textbox", { name: "Nome" })).toHaveValue("Michele");
  });

  it("has no detectable accessibility violations on either step, with errors too", async () => {
    const { container } = renderWithProviders(<RegisterForm />);
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole("button", { name: "Continua" }));
    await screen.findByText("Il nome della società deve avere almeno 2 caratteri");
    await expectNoA11yViolations(container);
    await fillSociety();
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole("button", { name: "Crea la società" }));
    await screen.findByText("Inserisci il cognome");
    await expectNoA11yViolations(container);
  });
});
