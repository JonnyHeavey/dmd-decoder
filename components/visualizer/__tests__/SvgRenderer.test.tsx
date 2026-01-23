import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SvgRenderer } from "../SvgRenderer";
import { ExonNode } from "@/lib/dmd/types";
import { AnimationProvider } from "@/components/providers/AnimationProvider";

const mockExons: ExonNode[] = [
  { id: 1, length: 1, startPhase: 0, endPhase: 0 },
  { id: 2, length: 1, startPhase: 0, endPhase: 0 },
  { id: 3, length: 1, startPhase: 0, endPhase: 0 },
];

describe("SvgRenderer", () => {
  it("renders correct number of exons", () => {
    const { container } = render(
      <AnimationProvider>
        <SvgRenderer exons={mockExons} />
      </AnimationProvider>
    );
    // m.g might render slightly differently structure wise, but aria-label should remain on the group.
    // However, m.g renders a 'g' element.
    const exons = container.querySelectorAll("g[aria-label^='Exon']");
    expect(exons.length).toBe(3);
  });

  it("calculates total width correctly", async () => {
     // LazyMotion loads features async. We might need to wait?
     // Actually domMax is passed to LazyMotion features.
     // In tests, it might run synchronously or we might need `await`.
     // But totalWidth is calculated in SvgRenderer before render.
     // SVG attributes are rendered on the svg element which is standard React.
    const { container } = render(
      <AnimationProvider>
         <SvgRenderer exons={mockExons} />
      </AnimationProvider>
    );
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("width", "148");
  });
});
