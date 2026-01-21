import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SvgRenderer } from "../SvgRenderer";
import { ExonNode } from "@/lib/dmd/types";

const mockExons: ExonNode[] = [
  { id: 1, length: 1, startPhase: 0, endPhase: 0 },
  { id: 2, length: 1, startPhase: 0, endPhase: 0 },
  { id: 3, length: 1, startPhase: 0, endPhase: 0 },
];

describe("SvgRenderer", () => {
  it("renders correct number of exons", () => {
    const { container } = render(<SvgRenderer exons={mockExons} />);
    const exons = container.querySelectorAll("g[aria-label^='Exon']");
    expect(exons.length).toBe(3);
  });

  it("calculates total width correctly", () => {
    const { container } = render(<SvgRenderer exons={mockExons} />);
    const svg = container.querySelector("svg");
    // 3 exons: 3 * 48 + 2 * 2 = 144 + 4 = 148
    expect(svg).toHaveAttribute("width", "148");
  });
});
