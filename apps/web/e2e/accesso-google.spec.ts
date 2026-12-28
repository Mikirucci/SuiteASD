import { expect, test } from "@playwright/test";
import { auditAccessibility } from "./support/axe";
import { mockApi } from "./support/mock-api";
import { routeApi } from "./support/route-api";

const SESSION = { accessToken: "access-google", refreshToken: "refresh-google" };

test("signs in with Google and lands on the page that was asked for", async ({ page }) => {
  await mockApi(page);
  const routed = await routeApi(page, { permissions: [] }, ({ method, path }) => {
    if (path !== "/auth/google") return undefined;
    return { body: method === "GET" ? { clientId: "client-1" } : SESSION };
  });
  // Google is replaced by an immediate redirect back with a token
  await page.route("https://accounts.google.com/**", async (route) => {
    const asked = new URL(route.request().url()).searchParams;
    const answer = new URLSearchParams({ state: asked.get("state") ?? "", id_token: "google-token" });
    await route.fulfill({ status: 302, headers: { location: `${asked.get("redirect_uri")}#${answer}` } });
  });

  await page.goto("/login?next=%2Fsezione-inesistente");
  const button = page.getByRole("button", { name: "Continua con Google" });
  await expect(button).toBeVisible();
  expect(await auditAccessibility(page)).toEqual([]);
  await button.click();

  await expect(page).toHaveURL("/sezione-inesistente");
  expect(routed.bodies.get("POST /auth/google")).toMatchObject({ idToken: "google-token" });
});

test("registers a society with Google, without a password", async ({ page }) => {
  await mockApi(page);
  const routed = await routeApi(page, { permissions: [] }, ({ method, path }) => {
    if (path === "/auth/google") return { body: { clientId: "client-1" } };
    if (path === "/auth/register" && method === "POST") return { status: 201, body: SESSION };
    return undefined;
  });
  const claims = Buffer.from(JSON.stringify({ email: "rita@gmail.com", given_name: "Rita", family_name: "Bianchi" })).toString("base64url");
  await page.route("https://accounts.google.com/**", async (route) => {
    const asked = new URL(route.request().url()).searchParams;
    const answer = new URLSearchParams({ state: asked.get("state") ?? "", id_token: `header.${claims}.signature` });
    await route.fulfill({ status: 302, headers: { location: `${asked.get("redirect_uri")}#${answer}` } });
  });

  await page.goto("/registrazione");
  await page.getByRole("button", { name: "Continua", exact: true }).click();
  await page.getByRole("button", { name: "Continua con Google" }).click();

  // Back from Google the account is done: the society is next, and the account is one step behind
  await expect(page).toHaveURL("/registrazione");
  await expect(page.getByRole("heading", { level: 2, name: "La società" })).toBeVisible();
  await page.getByRole("button", { name: "Indietro" }).click();
  await expect(page.getByRole("textbox", { name: "Email" })).toHaveValue("rita@gmail.com");
  await expect(page.getByLabel("Password", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Continua", exact: true }).click();
  await page.getByLabel("Nome della società").fill("Aquile Volley");
  await page.getByLabel("Sport").selectOption("VOLLEY");
  await page.getByLabel("Tipo di società").selectOption("ASD");
  await page.getByLabel("Quanti atleti").selectOption("UP_TO_50");
  expect(await auditAccessibility(page)).toEqual([]);
  await page.getByRole("checkbox", { name: /Dichiaro di avere i poteri/ }).check();
  await page.getByRole("checkbox", { name: /Approvo in modo specifico/ }).check();
  await page.getByRole("button", { name: "Crea la società" }).click();

  await expect.poll(() => routed.bodies.get("POST /auth/register")).toMatchObject({
    societyName: "Aquile Volley",
    admin: { email: "rita@gmail.com", firstName: "Rita", lastName: "Bianchi" },
    google: { idToken: `header.${claims}.signature` },
  });
});
