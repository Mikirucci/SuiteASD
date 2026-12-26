import { describe, expect, it } from "vitest";
import { ADMIN_ITEMS } from "@/features/shell/nav-items";
import { SERVICES, resolveServices } from "./services";
import { ADMIN_PERMISSIONS } from "./test-fixtures";

describe("resolveServices", () => {
  it("offers the four services to the administration, each leading to its page", () => {
    expect(resolveServices(ADMIN_PERMISSIONS).map((service) => [service.id, service.href])).toEqual([
      ["persone", "/tesserati"],
      ["calendario", "/calendario"],
      ["quote", "/quote"],
      ["documenti", "/scadenze"],
    ]);
  });

  it("drops the services the permissions do not allow", () => {
    expect(resolveServices(["members:read", "events:read"]).map((service) => service.id)).toEqual(["persone", "calendario"]);
  });

  it("returns nothing for somebody who can open none of them", () => {
    expect(resolveServices(["notifications:readOwn"])).toEqual([]);
  });

  it("only points at pages that exist in the menu", () => {
    const ids = ADMIN_ITEMS.map((item) => item.id);
    for (const { mainId } of SERVICES) expect(ids).toContain(mainId);
  });
});
