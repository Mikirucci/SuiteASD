import { describe, expect, it } from "vitest";
import { joinCode } from "./join-code";

describe("joinCode", () => {
  it.each([
    "Ab3_dE-9fGhIjKl",
    "  Ab3_dE-9fGhIjKl  ",
    "https://app.example.it/iscrizione/Ab3_dE-9fGhIjKl",
    "app.example.it/iscrizione/Ab3_dE-9fGhIjKl/",
    "/iscrizione/Ab3_dE-9fGhIjKl?fbclid=123",
  ])("reads the code from %s", (pasted) => {
    expect(joinCode(pasted)).toBe("Ab3_dE-9fGhIjKl");
  });

  it.each(["", "ciao", "due parole qui", "https://app.example.it/invito/abc", "https://app.example.it/iscrizione/"])("refuses %j", (pasted) => {
    expect(joinCode(pasted)).toBeNull();
  });
});
