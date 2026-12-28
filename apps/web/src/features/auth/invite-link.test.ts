import { describe, expect, it } from "vitest";
import { inviteLinkPath } from "./invite-link";

describe("inviteLinkPath", () => {
  it.each([
    ["https://app.suiteasd.it/iscrizione/AbC-1_2", "/iscrizione/AbC-1_2"],
    ["  localhost:3000/invito/tok_ABC-123/  ", "/invito/tok_ABC-123"],
    ["https://app.suiteasd.it/invito?token=tok_1", "/invito?token=tok_1"],
    ["/iscrizione/abc", "/iscrizione/abc"],
  ])("opens %s", (pasted, path) => {
    expect(inviteLinkPath(pasted)).toBe(path);
  });

  it.each(["", "ciao", "https://app.suiteasd.it/login", "https://app.suiteasd.it/iscrizione/a/../../login", "javascript:alert(1)", "http://["])(
    "refuses %s",
    (pasted) => {
      expect(inviteLinkPath(pasted)).toBeNull();
    },
  );
});
