import { describe, expect, it } from "vitest";
import { parseCode } from "./join-code";

const CODE = "Ab3_dE-9fGhIjKl";

describe("parseCode", () => {
  it.each([CODE, `  ${CODE}  `])("reads a bare code, which can be of either kind: %j", (pasted) => {
    expect(parseCode(pasted)).toEqual({ source: null, code: CODE });
  });

  it.each([`https://app.example.it/iscrizione/${CODE}`, `app.example.it/iscrizione/${CODE}/`, `/iscrizione/${CODE}?fbclid=123`])(
    "reads the code of an enrolment link from %s",
    (pasted) => {
      expect(parseCode(pasted)).toEqual({ source: "join", code: CODE });
    },
  );

  it.each([`https://app.example.it/invito/${CODE}`, `/invito/${CODE}/`, `https://app.example.it/invito?token=${CODE}`])(
    "reads the code of an invitation from %s",
    (pasted) => {
      expect(parseCode(pasted)).toEqual({ source: "invite", code: CODE });
    },
  );

  it.each(["", "ciao", "due parole qui", "https://app.example.it/invito", "https://app.example.it/iscrizione/"])("refuses %j", (pasted) => {
    expect(parseCode(pasted)).toBeNull();
  });
});
