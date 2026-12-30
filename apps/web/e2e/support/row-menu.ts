import type { Page } from "@playwright/test";

/** Opens the "⋯" menu of a record of a list and chooses one of its items. */
export async function pickFromMenu(page: Page, record: string, item: string): Promise<void> {
  await page.getByRole("button", { name: `Altre azioni di ${record}`, exact: true }).click();
  await page.getByRole("menuitem", { name: item, exact: true }).click();
}
