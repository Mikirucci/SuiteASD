import { describe, expect, it } from "vitest";
import { dotOfGender, genderLabelOf } from "./team-format";

describe("dotOfGender", () => {
  it("gives each gender its own colour", () => {
    expect(new Set([dotOfGender("FEMALE"), dotOfGender("MALE"), dotOfGender("MIXED")]).size).toBe(3);
  });
});

describe("genderLabelOf", () => {
  it("writes the gender in Italian and says nothing when it is unknown", () => {
    expect(genderLabelOf({ gender: "FEMALE" })).toBe("Femminile");
    expect(genderLabelOf({ gender: "MIXED" })).toBe("Mista");
    expect(genderLabelOf({ gender: null })).toBeNull();
  });
});
