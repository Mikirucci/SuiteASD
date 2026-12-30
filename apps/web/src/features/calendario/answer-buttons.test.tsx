import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AnswerButtons } from "./answer-buttons";
import type { ConvocationStatus } from "./types";

function setup(status: ConvocationStatus, pending = false) {
  const onConfirm = vi.fn();
  const onDecline = vi.fn();
  render(<AnswerButtons name="Sara Conti" status={status} pending={pending} onConfirm={onConfirm} onDecline={onDecline} />);
  return {
    yes: screen.getByRole("button", { name: "Ci sono: Sara Conti" }),
    no: screen.getByRole("button", { name: "Non ci sono: Sara Conti" }),
    onConfirm,
    onDecline,
  };
}

describe("AnswerButtons", () => {
  it.each([
    ["PENDING", "false", "false"],
    ["CONFIRMED", "true", "false"],
    ["DECLINED", "false", "true"],
  ] as const)("keeps both answers on screen and presses the one given: %s", (status, yesPressed, noPressed) => {
    const { yes, no } = setup(status);
    expect(yes).toHaveAttribute("aria-pressed", yesPressed);
    expect(no).toHaveAttribute("aria-pressed", noPressed);
  });

  it("reports each answer", async () => {
    const { yes, no, onConfirm, onDecline } = setup("PENDING");
    await userEvent.click(yes);
    await userEvent.click(no);
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onDecline).toHaveBeenCalledOnce();
  });

  it("does not send again an answer already given", async () => {
    const { yes, onConfirm } = setup("CONFIRMED");
    await userEvent.click(yes);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
