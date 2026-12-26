import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StateCounts } from "./state-counts";

describe("StateCounts", () => {
  it("writes every number with what it counts, leaving out the states of nobody", () => {
    const { container } = render(
      <StateCounts
        counts={[
          { count: 12, label: "in regola" },
          { count: 0, label: "in scadenza", tone: "warning" },
          { count: 2, label: "scaduti", tone: "danger" },
        ]}
        empty="Nessuna persona"
      />,
    );
    expect(screen.getByText("12 in regola")).toBeInTheDocument();
    expect(screen.getByText("2 scaduti")).toBeInTheDocument();
    expect(container).not.toHaveTextContent("in scadenza");
    expect(screen.queryByText("Nessuna persona")).not.toBeInTheDocument();
  });

  it("says so in words when every state is empty", () => {
    render(<StateCounts counts={[{ count: 0, label: "in regola" }]} empty="Nessuna persona" />);
    expect(screen.getByText("Nessuna persona")).toBeInTheDocument();
  });
});
