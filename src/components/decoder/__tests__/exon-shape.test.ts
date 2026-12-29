import { describe, expect, it } from "vitest";
import { EXONS } from "@/lib/dmd/gene";
import { junctionClearance, TILE } from "../exon-shape";

describe("exon tile geometry", () => {
  it("lets every pair of neighbours in the healthy gene nest without extra space", () => {
    for (let i = 1; i < EXONS.length; i++) {
      const left = EXONS[i - 1];
      const right = EXONS[i];
      if (!left || !right) continue;
      expect(junctionClearance(left.endPhase, right.startPhase)).toBe(0);
    }
  });

  it("keeps colliding edges apart", () => {
    expect(junctionClearance(1, 0)).toBe(TILE.cap); // point against flat
    expect(junctionClearance(0, 2)).toBe(TILE.cap); // flat against point
    expect(junctionClearance(1, 2)).toBe(TILE.cap * 2); // point against point
    expect(junctionClearance(2, 1)).toBe(0); // notch against notch leaves a hole
  });
});
