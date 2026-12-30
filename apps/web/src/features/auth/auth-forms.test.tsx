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
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(search.current), useRouter: () => ({ push: vi.fn() }) }));

const login = vi.fn();
const registerSociety = vi.fn();
const registerAccount = vi.fn();

vi.mock("./auth-provider", () => ({
  useAuth: () => ({ status: "unauthenticated", me: null, login, register: registerSociety, registerAccount, logout: vi.fn() }),
}));

function problem(status: number, code: string, errors?: Array<{ path: string; message: string }>) {
  return new ApiError(status, { type: "about:blank", title: "t", status, code, errors });
}

beforeEach(() => {
  search.current = "";
  login.mockReset();
  registerSociety.mockReset();
  registerAccount.mockReset();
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

  const next = () => userEvent.click(screen.getByRole("button", { name: "Continua" }));

  /** From "Chi sei" to the account step. */
  async function openAccount() {
    await next();
    await screen.findByRole("heading", { level: 2, name: "Il tuo account" });
  }

  async function fillAccount(overrides: { email?: string; confirm?: string } = {}) {
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Michele");
    await userEvent.type(screen.getByLabelText(/^Cognome/), "Rucci");
    await userEvent.type(screen.getByLabelText(/^Email/), overrides.email ?? "presidente@aquilevolley.it");
    await userEvent.type(screen.getByLabelText(/^Password/), "una-password-valida");
    await userEvent.type(screen.getByLabelText(/^Ripeti la password/), overrides.confirm ?? "una-password-valida");
  }

  async function fillSociety() {
    await userEvent.type(screen.getByLabelText(/^Nome della società/), "Aquile Volley");
    await userEvent.selectOptions(screen.getByLabelText(/^Sport/), "VOLLEY");
    await userEvent.selectOptions(screen.getByLabelText(/^Tipo di società/), "ASD");
    await userEvent.selectOptions(screen.getByLabelText(/^Quanti atleti/), "UP_TO_50");
  }

  /** Up to the society step, ready to be filled. */
  async function openSociety() {
    await openAccount();
    await fillAccount();
    await next();
    await screen.findByRole("heading", { level: 2, name: "La società" });
  }

  async function fillValid() {
    await openSociety();
    await fillSociety();
    await acceptTexts();
  }

  const create = () => userEvent.click(screen.getByRole("button", { name: "Crea la società" }));

  it("starts by asking who the person is, with all the steps in sight", () => {
    renderWithProviders(<RegisterForm />);
    expect(screen.getByText("Passo 1 di 3")).toBeInTheDocument();
    const steps = within(screen.getByRole("list", { name: "Passi del modulo" })).getAllByRole("listitem");
    expect(steps.map((step) => step.textContent)).toEqual(["Chi sei", "Il tuo account", "La società"]);
    expect(steps[0]).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("radio", { name: "Registro la mia società" })).toBeChecked();
    expect(screen.queryByLabelText(/^Email/)).not.toBeInTheDocument();
  });

  async function openPersonalAccount(area: string, role: RegExp) {
    await userEvent.click(screen.getByRole("radio", { name: area }));
    await userEvent.click(screen.getByRole("radio", { name: role }));
    await openAccount();
    expect(screen.getByText("Passo 2 di 2")).toBeInTheDocument();
  }

  const createAccount = () => userEvent.click(screen.getByRole("button", { name: "Crea il mio account" }));

  it("shows the roles of one area at a time", async () => {
    renderWithProviders(<RegisterForm />);
    expect(screen.getByRole("radio", { name: "Area segreteria" })).toBeChecked();
    expect(screen.queryByRole("radio", { name: /Sono un atleta/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Area atleta" }));
    expect(screen.getByRole("radio", { name: "Sono un atleta" })).toBeChecked();
    expect(screen.queryByRole("radio", { name: "Sono un allenatore" })).not.toBeInTheDocument();
  });

  it.each([
    ["Area atleta", /Sono un atleta/, "ATLETA"],
    ["Area atleta", /Sono un genitore/, "GENITORE"],
    ["Area segreteria", /Sono un dirigente/, "SEGRETERIA"],
    ["Area segreteria", /Sono un allenatore/, "ALLENATORE"],
    ["Area segreteria", /Faccio parte dello staff/, "STAFF"],
  ])("creates the account in the %s of who chooses %s without asking for a society or a link", async (area, role, kind) => {
    renderWithProviders(<RegisterForm />);
    await openPersonalAccount(area, role);
    await fillAccount();
    await userEvent.click(screen.getByRole("checkbox", { name: "Ho almeno 18 anni." }));
    await userEvent.click(await screen.findByRole("checkbox", { name: /Privacy del Gestore.*versione/ }));
    await createAccount();
    await waitFor(() =>
      expect(registerAccount).toHaveBeenCalledWith({
        kind,
        email: "presidente@aquilevolley.it",
        password: "una-password-valida",
        firstName: "Michele",
        lastName: "Rucci",
        adultDeclaration: true,
        privacyVersion: expect.any(String),
      }),
    );
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("creates no personal account without the age declaration and the privacy notice", async () => {
    renderWithProviders(<RegisterForm />);
    await openPersonalAccount("Area atleta", /Sono un atleta/);
    await fillAccount();
    await createAccount();
    expect(await screen.findByText("Per creare un account devi avere almeno 18 anni")).toBeInTheDocument();
    expect(screen.getByText("Conferma di aver letto la Privacy del Gestore")).toBeInTheDocument();
    expect(registerAccount).not.toHaveBeenCalled();
  });

  it("validates the account before moving on to the society", async () => {
    renderWithProviders(<RegisterForm />);
    await openAccount();
    await next();
    expect(await screen.findByText("Inserisci il nome")).toBeInTheDocument();
    expect(screen.getByText("Inserisci il cognome")).toBeInTheDocument();
    expect(screen.getByText("Inserisci un'email valida")).toBeInTheDocument();
    expect(screen.getByText("Passo 2 di 3")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("rejects short passwords and mismatching confirmation on the account step", async () => {
    renderWithProviders(<RegisterForm />);
    await openAccount();
    await userEvent.type(screen.getByLabelText(/^Password/), "corta");
    await next();
    expect(await screen.findByText("La password deve avere almeno 8 caratteri")).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText(/^Password/));
    await fillAccount({ confirm: "un-altra-password" });
    await next();
    expect(await screen.findByText("Le password non coincidono")).toBeInTheDocument();
    expect(screen.getByText("Passo 2 di 3")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("moves on with the Enter key and puts the focus on the new step", async () => {
    renderWithProviders(<RegisterForm />);
    await openAccount();
    await fillAccount();
    await userEvent.type(screen.getByLabelText(/^Ripeti la password/), "{Enter}");
    const heading = await screen.findByRole("heading", { level: 2, name: "La società" });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByText("Passo 3 di 3")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("keeps what was typed when going back and forth", async () => {
    renderWithProviders(<RegisterForm />);
    await openSociety();
    await userEvent.type(screen.getByLabelText(/^Nome della società/), "Aquile Volley");
    await userEvent.click(screen.getByRole("button", { name: "Indietro" }));
    const heading = await screen.findByRole("heading", { level: 2, name: "Il tuo account" });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Michele");
    await next();
    expect(await screen.findByLabelText(/^Nome della società/)).toHaveValue("Aquile Volley");
  });

  it("asks about the society before creating it", async () => {
    renderWithProviders(<RegisterForm />);
    await openSociety();
    await create();
    expect(await screen.findByText("Il nome della società deve avere almeno 2 caratteri")).toBeInTheDocument();
    expect(screen.getByText("Scegli lo sport")).toBeInTheDocument();
    expect(screen.getByText("Scegli il tipo di società")).toBeInTheDocument();
    expect(screen.getByText("Indica quanti atleti avete")).toBeInTheDocument();
    expect(registerSociety).not.toHaveBeenCalled();
  });

  it("maps the form to the API payload", async () => {
    registerSociety.mockResolvedValue(undefined);
    renderWithProviders(<RegisterForm />);
    await fillValid();
    await create();
    await waitFor(() =>
      expect(registerSociety).toHaveBeenCalledWith({
        societyName: "Aquile Volley",
        admin: { email: "presidente@aquilevolley.it", password: "una-password-valida", firstName: "Michele", lastName: "Rucci" },
        legal: { termsVersion: "1.0", dpaVersion: "1.1", operatorPrivacyVersion: "1.3", specificClausesApproved: true },
        profile: { sport: "VOLLEY", legalForm: "ASD", athletes: "UP_TO_50" },
      }),
    );
  });

  it("needs both confirmations, and links the texts in another tab", async () => {
    renderWithProviders(<RegisterForm />);
    await openSociety();
    await fillSociety();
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
    await openSociety();
    await fillSociety();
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

  it("shows a rejected society name on its field", async () => {
    registerSociety.mockRejectedValue(problem(422, "validation_failed", [{ path: "societyName", message: "Too long" }]));
    renderWithProviders(<RegisterForm />);
    await fillValid();
    await create();
    const field = screen.getByLabelText(/^Nome della società/);
    await waitFor(() => expect(field).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByRole("alert")).toHaveTextContent("Alcuni dati non sono validi");
  });

  it("has no detectable accessibility violations on any step, with errors too", async () => {
    const { container } = renderWithProviders(<RegisterForm />);
    await expectNoA11yViolations(container);
    await openAccount();
    await next();
    await screen.findByText("Inserisci il cognome");
    await expectNoA11yViolations(container);
    await fillAccount();
    await next();
    await screen.findByRole("heading", { level: 2, name: "La società" });
    await create();
    await screen.findByText("Scegli lo sport");
    await expectNoA11yViolations(container);
  });
});
