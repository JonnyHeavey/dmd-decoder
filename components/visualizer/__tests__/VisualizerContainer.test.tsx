import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { VisualizerContainer } from "../VisualizerContainer";

// Mock the hook
vi.mock("@/lib/dmd/use-dmd-logic", () => ({
  useDmdLogic: () => ({
    exons: [
      { id: 1, length: 1, startPhase: 0, endPhase: 0 },
      { id: 2, length: 1, startPhase: 0, endPhase: 0 },
    ],
  }),
}));

describe("VisualizerContainer", () => {
  it("renders with data from hook", () => {
    render(<VisualizerContainer />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });
});
