import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/** Opens the "⋯" menu of a record and chooses one of its items, the way a person does. */
export async function pickFromMenu(trigger: string | RegExp, item: string | RegExp): Promise<void> {
  await userEvent.click(await screen.findByRole("button", { name: trigger }));
  await userEvent.click(await screen.findByRole("menuitem", { name: item }));
}

/** The same, starting from the row of a list. */
export async function pickFromRow(row: HTMLElement, item: string | RegExp): Promise<void> {
  await userEvent.click(within(row).getByRole("button", { name: /^Altre azioni di/ }));
  await userEvent.click(await screen.findByRole("menuitem", { name: item }));
}

/** What the "⋯" menu of a row offers, as written in it. The menu is closed again. */
export async function menuOfRow(row: HTMLElement): Promise<string[]> {
  await userEvent.click(within(row).getByRole("button", { name: /^Altre azioni di/ }));
  const items = (await screen.findAllByRole("menuitem")).map((item) => item.textContent ?? "");
  await userEvent.keyboard("{Escape}");
  await waitFor(() => {
    if (screen.queryByRole("menu")) throw new Error("The menu is still open");
  });
  return items;
}
