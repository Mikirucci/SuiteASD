import { ADMIN_ITEMS, filterItems } from "@/features/shell/nav-items";

export type ServiceId = "persone" | "calendario" | "quote" | "documenti";

export interface ServiceDefinition {
  id: ServiceId;
  title: string;
  /** Nav item the service opens; also the permission that decides whether it shows at all. */
  mainId: string;
}

/** The services the home puts first: the four parts of the menu that are opened every day. */
export const SERVICES: readonly ServiceDefinition[] = [
  { id: "persone", title: "Persone", mainId: "tesserati" },
  { id: "calendario", title: "Calendario e partite", mainId: "calendario" },
  { id: "quote", title: "Pagamenti", mainId: "quote" },
  { id: "documenti", title: "Documenti e scadenze", mainId: "scadenze" },
];

export interface ResolvedService {
  id: ServiceId;
  title: string;
  href: string;
}

/** The services the user may open. The other pages are one tap away in the menu, so the home does not list them again. */
export function resolveServices(permissions: readonly string[]): ResolvedService[] {
  const items = filterItems(ADMIN_ITEMS, permissions);
  return SERVICES.flatMap(({ id, title, mainId }) => {
    const main = items.find((item) => item.id === mainId);
    return main ? [{ id, title, href: main.href }] : [];
  });
}
