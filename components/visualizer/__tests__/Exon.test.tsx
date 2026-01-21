import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Exon } from "../Exon";
import { ExonNode } from "@/lib/dmd/types";

describe("Exon", () => {
  const mockExon: ExonNode = {
    id: 1,
    length: 100,
    startPhase: 0,
    endPhase: 1,
  };

  it("renders correct exon number", () => {
    render(
      <svg>
        <Exon exon={mockExon} x={0} />
      </svg>
    );
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("renders with correct styling classes", () => {
    const { container } = render(
      <svg>
        <Exon exon={mockExon} x={0} />
      </svg>
    );
    const rect = container.querySelector("rect");
    expect(rect).toHaveClass("fill-blue-500");
  });
});
