import { expect, test } from "@playwright/test";
import { createDemoSociety } from "./support/demo-society";
import { loginAs } from "./support/session";

// The refresh token is a cookie of the real backend: no script of the page can read it (D-74).
test("la sessione resta dopo un ricaricamento senza token leggibili dalla pagina, e «Esci» la chiude", async ({
  page,
  context,
}) => {
  test.setTimeout(180_000);
  const society = await createDemoSociety();
  await loginAs(page, society.people.admin);

  const cookies = await context.cookies();
  expect(cookies).toMatchObject([{ name: "suiteasd_refresh", httpOnly: true, sameSite: "Strict", path: "/api/v1/auth" }]);
  const readable = await page.evaluate(() => JSON.stringify(localStorage) + document.cookie);
  expect(readable).not.toContain(cookies[0]?.value);

  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Ciao");

  await page.getByRole("button", { name: "Esci" }).click();
  await expect(page).toHaveURL(/\/login/);
  await expect.poll(async () => (await context.cookies()).length).toBe(0);
});
