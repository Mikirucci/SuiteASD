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
  const button = page.getByRole("button", { name: "Accedi con Google" });
  await expect(button).toBeVisible();
  expect(await auditAccessibility(page)).toEqual([]);
  await button.click();

  await expect(page).toHaveURL("/sezione-inesistente");
  expect(routed.bodies.get("POST /auth/google")).toMatchObject({ idToken: "google-token" });
});
