import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Exon } from "../Exon";
import { ExonNode } from "@/lib/dmd/types";

describe("Exon", () => {
  const mockExon: ExonNode = {
    id: 5,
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
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders with correct aria-label including phases", () => {
    render(
      <svg>
        <Exon exon={mockExon} x={0} />
      </svg>
    );
    expect(
      screen.getByRole("group", { name: /Exon 5, Phase 0 to 1/i })
    ).toBeInTheDocument();
  });

  it("renders path element for phase shapes", () => {
    const { container } = render(
      <svg>
        <Exon exon={mockExon} x={0} />
      </svg>
    );
    const path = container.querySelector("path");
    expect(path).toBeInTheDocument();
    expect(path).toHaveAttribute("d");
  });

  describe("Phase Shape Tests", () => {
    it("renders Phase 0 (flat) end shape", () => {
      const exon: ExonNode = { id: 10, length: 100, startPhase: 0, endPhase: 0 };
      const { container } = render(
        <svg>
          <Exon exon={exon} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      // Phase 0 end should have flat right edge (L 48 0 L 48 64)
      expect(path?.getAttribute("d")).toContain("L 48 0 L 48 64");
    });

    it("renders Phase 1 (>) end shape - protrusion", () => {
      const exon: ExonNode = { id: 10, length: 100, startPhase: 0, endPhase: 1 };
      const { container } = render(
        <svg>
          <Exon exon={exon} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      // Phase 1 end should have chevron pointing right (L 48 32 L 40 64)
      expect(path?.getAttribute("d")).toContain("L 48 32 L 40 64");
    });

    it("renders Phase 2 (<) end shape - notch", () => {
      const exon: ExonNode = { id: 10, length: 100, startPhase: 0, endPhase: 2 };
      const { container } = render(
        <svg>
          <Exon exon={exon} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      // Phase 2 end should have notch (L 48 0 L 40 32 L 48 64)
      expect(path?.getAttribute("d")).toContain("L 48 0 L 40 32 L 48 64");
    });

    it("renders Phase 1 start shape - notch", () => {
      const exon: ExonNode = { id: 10, length: 100, startPhase: 1, endPhase: 0 };
      const { container } = render(
        <svg>
          <Exon exon={exon} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      // Phase 1 start should have notch (L 0 64 L 8 32 L 0 0)
      expect(path?.getAttribute("d")).toContain("L 0 64 L 8 32 L 0 0");
    });

    it("renders Phase 2 start shape - protrusion", () => {
      const exon: ExonNode = { id: 10, length: 100, startPhase: 2, endPhase: 0 };
      const { container } = render(
        <svg>
          <Exon exon={exon} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      // Phase 2 start should have protrusion (L 0 32 L 8 0)
      expect(path?.getAttribute("d")).toContain("L 0 32 L 8 0");
    });
  });

  describe("Gene Termini Handling", () => {
    it("forces Exon 1 start to be flat (Phase 0)", () => {
      // Exon 1 should have flat start edge regardless of startPhase
      const exon1: ExonNode = { id: 1, length: 100, startPhase: 2, endPhase: 1 };
      const { container } = render(
        <svg>
          <Exon exon={exon1} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      // Should have flat left edge (L 0 64 L 0 0), not Phase 2 shape
      expect(path?.getAttribute("d")).toContain("L 0 64 L 0 0");
    });

    it("forces Exon 79 end to be flat (Phase 0)", () => {
      // Exon 79 should have flat end edge regardless of endPhase
      const exon79: ExonNode = { id: 79, length: 100, startPhase: 1, endPhase: 2 };
      const { container } = render(
        <svg>
          <Exon exon={exon79} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      // Should have flat right edge (L 48 0 L 48 64), not Phase 2 shape
      expect(path?.getAttribute("d")).toContain("L 48 0 L 48 64");
    });
  });

  describe("Phase Color Application", () => {
    it("applies Phase 0 color for endPhase 0", () => {
      const exon: ExonNode = { id: 10, length: 100, startPhase: 0, endPhase: 0 };
      const { container } = render(
        <svg>
          <Exon exon={exon} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      expect(path).toHaveStyle({ fill: "var(--phase-0-color)" });
    });

    it("applies Phase 1 color for endPhase 1", () => {
      const exon: ExonNode = { id: 10, length: 100, startPhase: 0, endPhase: 1 };
      const { container } = render(
        <svg>
          <Exon exon={exon} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      expect(path).toHaveStyle({ fill: "var(--phase-1-color)" });
    });

    it("applies Phase 2 color for endPhase 2", () => {
      const exon: ExonNode = { id: 10, length: 100, startPhase: 0, endPhase: 2 };
      const { container } = render(
        <svg>
          <Exon exon={exon} x={0} />
        </svg>
      );
      const path = container.querySelector("path");
      expect(path).toHaveStyle({ fill: "var(--phase-2-color)" });
    });
  });

  describe("Accessibility", () => {
    it("has title element with phase information", () => {
      const { container } = render(
        <svg>
          <Exon exon={mockExon} x={0} />
        </svg>
      );
      const title = container.querySelector("title");
      expect(title).toBeInTheDocument();
      expect(title?.textContent).toContain("Phase 0 → Phase 1");
    });
  });
});
