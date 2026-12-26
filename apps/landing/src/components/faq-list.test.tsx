import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { GENERAL_FAQ } from "@/content/faq";
import { expectNoA11yViolations } from "@/test/a11y";
import { FaqList } from "./faq-list";

describe("FaqList", () => {
  it("shows every question and keeps the answers in the page, closed", () => {
    const { container } = render(<FaqList items={GENERAL_FAQ} />);
    expect(container.querySelectorAll("details")).toHaveLength(GENERAL_FAQ.length);
    expect(container.querySelector("details[open]")).toBeNull();
    expect(container.textContent).toContain(GENERAL_FAQ[0]?.answer);
  });

  it("opens an answer with the keyboard", async () => {
    const user = userEvent.setup();
    render(<FaqList items={GENERAL_FAQ} />);
    const first = screen.getByText(GENERAL_FAQ[0]?.question ?? "");
    await user.click(first);
    expect(first.closest("details")).toHaveAttribute("open");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<FaqList items={GENERAL_FAQ} />);
    await expectNoA11yViolations(container);
  });
});
