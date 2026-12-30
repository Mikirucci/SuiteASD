import { screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Role } from "@/lib/api";
import { installFakeApi } from "@/test/fake-api";
import { renderWithQuery } from "@/test/render-with-query";
import { AdministrationFrame, PersonalFrame } from "./area-frames";

const mocks = vi.hoisted(() => ({
  roles: { current: ["ADMIN"] as string[] },
  signedIn: { current: true },
  replace: vi.fn<(url: string) => void>(),
  pathname: { current: "/" },
  permissions: { current: ["members:read"] as string[] },
  linked: { current: true },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname.current,
  useRouter: () => ({ replace: mocks.replace }),
}));
vi.mock("@/features/personale/locked-area", () => ({ LockedArea: () => <p>area bloccata</p> }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/auth/auth-provider", () => ({
  useAuth: () => ({
    status: mocks.signedIn.current ? "authenticated" : "loading",
    me: mocks.signedIn.current
      ? { user: { firstName: "Sara", lastName: "Conti" }, society: mocks.linked.current ? { name: "Aquile Volley" } : null, roles: mocks.roles.current as Role[], permissions: mocks.permissions.current }
      : null,
    logout: vi.fn(),
  }),
}));

beforeEach(() => {
  mocks.roles.current = ["ADMIN"];
  mocks.signedIn.current = true;
  mocks.linked.current = true;
  mocks.pathname.current = "/";
  mocks.permissions.current = ["members:read"];
  mocks.replace.mockReset();
  installFakeApi({ "GET /notifications/unread-count": { body: { count: 0 } } });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AdministrationFrame route guard", () => {
  it("replaces a section the role cannot use with a clear page, and never mounts it", () => {
    mocks.roles.current = ["ALLENATORE"];
    mocks.pathname.current = "/altro/staff";
    renderWithQuery(<AdministrationFrame>contenuto riservato</AdministrationFrame>);
    expect(screen.getByRole("heading", { level: 1, name: "Non hai accesso a questa sezione" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Torna alla home" })).toHaveAttribute("href", "/");
    expect(screen.queryByText("contenuto riservato")).not.toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("guards the pages below a section too", () => {
    mocks.pathname.current = "/tesserati/abc";
    mocks.permissions.current = [];
    renderWithQuery(<AdministrationFrame>contenuto riservato</AdministrationFrame>);
    expect(screen.getByRole("heading", { level: 1, name: "Non hai accesso a questa sezione" })).toBeInTheDocument();
  });

  it("shows the section to a role that has the permission, and the home to everybody", () => {
    mocks.pathname.current = "/tesserati";
    renderWithQuery(<AdministrationFrame>contenuto riservato</AdministrationFrame>);
    expect(screen.getByText("contenuto riservato")).toBeInTheDocument();
  });

  it("does not guard the home nor addresses outside the menu", () => {
    mocks.permissions.current = [];
    mocks.pathname.current = "/";
    const { unmount } = renderWithQuery(<AdministrationFrame>contenuto riservato</AdministrationFrame>);
    expect(screen.getByText("contenuto riservato")).toBeInTheDocument();
    unmount();
    mocks.pathname.current = "/sezione-inesistente";
    renderWithQuery(<AdministrationFrame>contenuto riservato</AdministrationFrame>);
    expect(screen.getByText("contenuto riservato")).toBeInTheDocument();
  });
});

describe("AdministrationFrame", () => {
  it("shows the administration to staff, with no link to a personal area they do not have", () => {
    renderWithQuery(<AdministrationFrame>contenuto</AdministrationFrame>);
    expect(screen.getByText("contenuto")).toBeInTheDocument();
    const sidebar = screen.getByRole("navigation", { name: "Sezioni" });
    expect(within(sidebar).getByRole("link", { name: "Tesserati" })).toBeInTheDocument();
    expect(within(sidebar).queryByRole("link", { name: "La mia area personale" })).not.toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("offers staff who are also athletes or parents a way to their personal area", () => {
    mocks.roles.current = ["ALLENATORE", "GENITORE"];
    renderWithQuery(<AdministrationFrame>contenuto</AdministrationFrame>);
    const sidebar = screen.getByRole("navigation", { name: "Sezioni" });
    expect(within(sidebar).getByRole("link", { name: "La mia area personale" })).toHaveAttribute("href", "/area-personale");
  });

  it.each([["ATLETA"], ["GENITORE"]])("sends a user who is only %s to their personal area, showing nothing meanwhile", async (role) => {
    mocks.roles.current = [role];
    renderWithQuery(<AdministrationFrame>contenuto</AdministrationFrame>);
    expect(screen.queryByText("contenuto")).not.toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Reindirizzamento in corso" })).toBeInTheDocument();
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/area-personale"));
  });

  it("waits for the user before deciding", () => {
    mocks.signedIn.current = false;
    renderWithQuery(<AdministrationFrame>contenuto</AdministrationFrame>);
    expect(screen.queryByText("contenuto")).not.toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});

describe("PersonalFrame", () => {
  beforeEach(() => {
    mocks.pathname.current = "/area-personale";
  });

  it("gives athletes and parents their own, shorter navigation", () => {
    mocks.roles.current = ["ATLETA"];
    renderWithQuery(<PersonalFrame>contenuto</PersonalFrame>);
    expect(screen.getByText("contenuto")).toBeInTheDocument();
    const sidebar = screen.getByRole("navigation", { name: "Sezioni" });
    expect(within(sidebar).getAllByRole("link").map((link) => link.textContent?.trim())).toEqual([
      "Home",
      "Calendario",
      "Documenti",
      "Pagamenti",
      "Classifica",
      "Convenzioni",
      "Notifiche",
      "Profilo",
    ]);
    expect(within(sidebar).getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(within(sidebar).queryByRole("link", { name: "Tesserati" })).not.toBeInTheDocument();
    expect(within(sidebar).queryByRole("link", { name: "Amministrazione" })).not.toBeInTheDocument();
  });

  it("keeps Home active only on the home of the area, not on its pages", () => {
    mocks.roles.current = ["GENITORE"];
    mocks.pathname.current = "/area-personale/documenti";
    renderWithQuery(<PersonalFrame>contenuto</PersonalFrame>);
    const sidebar = screen.getByRole("navigation", { name: "Sezioni" });
    expect(within(sidebar).getByRole("link", { name: "Documenti" })).toHaveAttribute("aria-current", "page");
    expect(within(sidebar).getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("pins the four most used sections to the bottom bar of the phone", () => {
    mocks.roles.current = ["GENITORE"];
    renderWithQuery(<PersonalFrame>contenuto</PersonalFrame>);
    const bar = screen.getByRole("navigation", { name: "Navigazione principale" });
    expect(within(bar).getAllByRole("link").map((link) => link.textContent?.trim())).toEqual(["Home", "Calendario", "Documenti", "Pagamenti"]);
  });

  it("lets staff who are also parents step back to the administration", () => {
    mocks.roles.current = ["ADMIN", "GENITORE"];
    renderWithQuery(<PersonalFrame>contenuto</PersonalFrame>);
    const sidebar = screen.getByRole("navigation", { name: "Sezioni" });
    expect(within(sidebar).getByRole("link", { name: "Amministrazione" })).toHaveAttribute("href", "/");
  });

  it("sends somebody with no personal area back to the administration", async () => {
    mocks.roles.current = ["ADMIN"];
    renderWithQuery(<PersonalFrame>contenuto</PersonalFrame>);
    expect(screen.queryByText("contenuto")).not.toBeInTheDocument();
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/"));
  });

  it("gives an account with no society the locked dashboard instead of the pages", () => {
    mocks.linked.current = false;
    mocks.roles.current = [];
    renderWithQuery(<PersonalFrame>contenuto</PersonalFrame>);
    expect(screen.getByText("area bloccata")).toBeInTheDocument();
    expect(screen.queryByText("contenuto")).not.toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("brings an account with no society back to the home of the area", async () => {
    mocks.linked.current = false;
    mocks.roles.current = [];
    mocks.pathname.current = "/area-personale/documenti";
    renderWithQuery(<PersonalFrame>contenuto</PersonalFrame>);
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/area-personale"));
  });
});
