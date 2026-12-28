import { expect, test, type Page } from "@playwright/test";
import { auditAccessibility } from "./support/axe";
import { MOCK, mockApi, seedStoredSession } from "./support/mock-api";
import { routeApi } from "./support/route-api";

test.describe("access control", () => {
  test("a private route sends anonymous users to /login and remembers the destination", async ({ page }) => {
    await mockApi(page);
    await page.goto("/tesserati");
    await expect(page).toHaveURL(/\/login\?next=%2Ftesserati$/);
    await expect(page.getByRole("heading", { level: 1, name: "Bentornato" })).toBeVisible();
  });

  test("a returning user stays signed in after a reload", async ({ page }) => {
    const api = await mockApi(page);
    await seedStoredSession(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Ciao Michele/ })).toBeVisible();
    expect(api.calls).toContain("POST /auth/refresh");
  });

  test("an authenticated user is redirected away from /login", async ({ page }) => {
    await mockApi(page);
    await seedStoredSession(page);
    await page.goto("/login");
    await expect(page).toHaveURL("/");
  });
});

test.describe("login", () => {
  test("has no WCAG A/AA violations", async ({ page }) => {
    await mockApi(page);
    await page.goto("/login");
    await expect(page.getByRole("heading", { level: 1, name: "Bentornato" })).toBeVisible();
    expect(await auditAccessibility(page)).toEqual([]);
  });

  test("shows validation errors next to the fields", async ({ page }) => {
    await mockApi(page);
    await page.goto("/login");
    await page.getByRole("button", { name: "Accedi" }).click();
    await expect(page.getByText("Inserisci un'email valida")).toBeVisible();
    await expect(page.getByText("Inserisci la password")).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  });

  test("shows a clear message for wrong credentials", async ({ page }) => {
    await mockApi(page);
    await page.goto("/login");
    await page.getByLabel("Email").fill(MOCK.email);
    await page.getByLabel(/^Password/).fill(MOCK.wrongPassword);
    await page.getByRole("button", { name: "Accedi" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Email o password non corretta." })).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("logs in, lands on the destination and can log out", async ({ page }) => {
    await mockApi(page);
    await page.goto("/sezione-inesistente");
    await page.getByLabel("Email").fill(MOCK.email);
    await page.getByLabel(/^Password/).fill(MOCK.password);
    await page.getByRole("button", { name: "Accedi" }).click();

    await expect(page).toHaveURL("/sezione-inesistente");
    await expect(page.getByRole("heading", { level: 1, name: "Questa pagina non è ancora disponibile" })).toBeVisible();
    const sidebar = page.getByRole("navigation", { name: "Sezioni" });
    await expect(sidebar.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(sidebar.locator("[aria-current='page']")).toHaveCount(0);

    await page.getByRole("button", { name: "Esci" }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { level: 1, name: "Bentornato" })).toBeVisible();
  });

  test("password can be revealed", async ({ page }) => {
    await mockApi(page);
    await page.goto("/login");
    const password = page.getByLabel(/^Password/);
    await expect(password).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Mostra password" }).click();
    await expect(password).toHaveAttribute("type", "text");
  });
});

test.describe("society registration", () => {
  const next = (page: Page) => page.getByRole("button", { name: "Continua", exact: true }).click();
  const create = (page: Page) => page.getByRole("button", { name: "Crea la società" }).click();

  async function openAccount(page: Page) {
    await next(page);
    await expect(page.getByRole("heading", { level: 2, name: "Il tuo account" })).toBeFocused();
  }

  async function fillAccount(page: Page, email: string, confirmation: string) {
    await page.getByRole("textbox", { name: "Nome", exact: true }).fill("Michele");
    await page.getByLabel("Cognome").fill("Rucci");
    await page.getByRole("textbox", { name: "Email" }).fill(email);
    await page.getByLabel(/^Password/).fill(MOCK.password);
    await page.getByLabel(/^Ripeti la password/).fill(confirmation);
  }

  async function fillSociety(page: Page) {
    await page.getByLabel("Nome della società").fill("Aquile Volley");
    await page.getByLabel("Sport").selectOption("VOLLEY");
    await page.getByLabel("Tipo di società").selectOption("ASD");
    await page.getByLabel("Quanti atleti").selectOption("UP_TO_50");
  }

  async function openSociety(page: Page, email: string = MOCK.email) {
    await openAccount(page);
    await fillAccount(page, email, MOCK.password);
    await next(page);
    await expect(page.getByRole("heading", { level: 2, name: "La società" })).toBeFocused();
  }

  async function acceptTexts(page: Page) {
    await page.getByRole("checkbox", { name: /Dichiaro di avere i poteri/ }).check();
    await page.getByRole("checkbox", { name: /clausole indicate al punto 13/ }).check();
  }

  test("asks who the person is and shows the steps", async ({ page }) => {
    await mockApi(page);
    await page.goto("/registrazione");
    await expect(page.getByRole("heading", { level: 2, name: "Chi sei?" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Passi del modulo" }).getByRole("listitem")).toHaveText(["Chi sei", "Il tuo account", "La società"]);
    expect(await auditAccessibility(page)).toEqual([]);
  });

  test("gives an athlete an account with a locked dashboard, which the code of the society opens", async ({ page }) => {
    await mockApi(page);
    let linked = false;
    const user = { id: "u9", email: "marco@example.it", firstName: "Marco", lastName: "Riva", emailVerified: true };
    const society = { id: "s1", name: "Aquile Volley" };
    const session = (inside: boolean) => ({
      accessToken: "access-token-9",
      refreshToken: "refresh-token-9",
      tokenType: "Bearer",
      expiresIn: 900,
      user,
      society: inside ? society : null,
      roles: inside ? ["ATLETA"] : [],
    });
    const me = () => ({
      user: { ...user, phone: null },
      society: linked ? { ...society, slug: "aquile-volley" } : null,
      signedUpAs: "ATLETA",
      roles: linked ? ["ATLETA"] : [],
      permissions: [],
      societies: linked ? [{ ...society, roles: ["ATLETA"] }] : [],
      member: null,
      children: [],
    });
    const headers = {
      "access-control-allow-origin": "http://localhost:3000",
      "access-control-allow-headers": "authorization,content-type,idempotency-key",
      "content-type": "application/json",
    };
    await page.route(/\/api\/v1\/(auth\/register\/account|me|me\/society-link|join\/[^/]+)$/, async (route) => {
      const request = route.request();
      if (request.method() === "OPTIONS") return route.fallback();
      const path = new URL(request.url()).pathname.replace(/^\/api\/v1/, "");
      if (path === "/me") return route.fulfill({ headers, json: me() });
      if (path === "/auth/register/account") return route.fulfill({ status: 201, headers, json: session(false) });
      if (path === "/me/society-link") {
        linked = true;
        return route.fulfill({ headers, json: session(true) });
      }
      return route.fulfill({ headers, json: { society: { name: society.name }, team: null } });
    });

    await page.goto("/registrazione");
    await page.getByText("Sono un atleta", { exact: true }).click();
    await next(page);
    await fillAccount(page, user.email, MOCK.password);
    await page.getByRole("checkbox", { name: "Ho almeno 18 anni." }).check();
    await page.getByRole("checkbox", { name: /Ho letto la Privacy del Gestore/ }).check();
    await page.getByRole("button", { name: "Crea il mio account" }).click();

    await expect(page).toHaveURL("/area-personale");
    await expect(page.getByText("Il tuo account non è ancora collegato a una società.")).toBeVisible();
    await expect(page.getByRole("list", { name: "Sezioni bloccate" })).toContainText("Documenti");
    expect(await auditAccessibility(page)).toEqual([]);

    await page.getByLabel("Codice o link della società").fill("https://suiteasd.example/iscrizione/Ab3_dE-9fGhIjKl");
    await page.getByRole("button", { name: "Continua", exact: true }).click();
    await page.getByLabel("Data di nascita").fill("1998-04-12");
    await page.getByRole("checkbox", { name: /Ho letto l'informativa privacy/ }).check();
    expect(await auditAccessibility(page)).toEqual([]);
    await page.getByRole("button", { name: "Sblocca la mia area" }).click();

    await expect(page.getByRole("navigation", { name: "Sezioni" }).getByRole("link", { name: "Documenti" })).toBeVisible();
    await expect(page.getByText("Il tuo account non è ancora collegato a una società.")).toBeHidden();
  });

  test("validates each step before moving on and before sending", async ({ page }) => {
    const api = await mockApi(page);
    await page.goto("/registrazione");
    await openAccount(page);
    await next(page);
    await expect(page.getByText("Inserisci il nome")).toBeVisible();
    await fillAccount(page, MOCK.email, "un-altra-password");
    await next(page);
    await expect(page.getByText("Le password non coincidono")).toBeVisible();
    await page.getByLabel(/^Ripeti la password/).fill(MOCK.password);
    await next(page);
    await create(page);
    await expect(page.getByText("Il nome della società deve avere almeno 2 caratteri")).toBeVisible();
    expect(api.calls).not.toContain("POST /auth/register");
  });

  test("keeps the account when going back from the society step", async ({ page }) => {
    await mockApi(page);
    await page.goto("/registrazione");
    await openSociety(page);
    await page.getByRole("button", { name: "Indietro" }).click();
    await expect(page.getByRole("textbox", { name: "Email" })).toHaveValue(MOCK.email);
  });

  test("reports an email that is already registered on the email field", async ({ page }) => {
    await mockApi(page);
    await page.goto("/registrazione");
    await openSociety(page, MOCK.takenEmail);
    await fillSociety(page);
    await acceptTexts(page);
    await create(page);
    await expect(page.getByText("Esiste già un account con questa email")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Email" })).toHaveAttribute("aria-invalid", "true");
  });

  test("creates the society and opens the app", async ({ page }) => {
    const api = await mockApi(page);
    await page.goto("/registrazione");
    await openSociety(page);
    await fillSociety(page);
    await create(page);
    await expect(page.getByText("Approva le clausole indicate al punto 13 dei Termini")).toBeVisible();
    expect(await auditAccessibility(page)).toEqual([]);
    expect(api.calls).not.toContain("POST /auth/register");
    await acceptTexts(page);
    await create(page);
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1, name: /Ciao Michele/ })).toBeVisible();
    expect(api.calls).toContain("POST /auth/register");
  });

  test("fits a 320px phone without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await mockApi(page);
    await page.goto("/registrazione");
    await openSociety(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("app shell on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("uses the bottom bar and a menu drawer with the topic groups instead of the sidebar", async ({ page }) => {
    await mockApi(page);
    await routeApi(page, { roles: ["ADMIN"], permissions: ["members:read", "events:read", "payments:read", "automations:read", "notifications:readOwn"] }, () => undefined);
    await seedStoredSession(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Ciao Michele/ })).toBeVisible();

    const bar = page.getByRole("navigation", { name: "Navigazione principale" });
    await expect(bar).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Sezioni", exact: true })).toBeHidden();

    await expect(bar.getByRole("link")).toHaveText(["Home", "Tesserati", "Calendario", "Pagamenti"]);
    await bar.getByRole("button", { name: "Menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Menu" });
    await expect(drawer.getByRole("link", { name: "Automazioni" })).toBeHidden();
    await drawer.getByRole("button", { name: "Comunicazione" }).click();
    await expect(drawer.getByRole("link", { name: "Automazioni" })).toBeVisible();
    await drawer.getByRole("link", { name: "Automazioni" }).click();
    await expect(page).toHaveURL("/automazioni");
    await expect(drawer).toBeHidden();
  });

  test("has no WCAG A/AA violations", async ({ page }) => {
    await mockApi(page);
    await seedStoredSession(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Ciao Michele/ })).toBeVisible();
    await page.waitForTimeout(1200);
    expect(await auditAccessibility(page)).toEqual([]);
  });
});
