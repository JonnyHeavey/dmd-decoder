import { describe, expect, it } from "vitest";
import { analyseDeletion } from "../analysis";
import { interpret } from "../interpretation";

const read = (start: number, end: number) => interpret(analyseDeletion({ start, end }));

describe("interpret", () => {
  it("associates out-of-frame deletions with Duchenne", () => {
    const result = read(45, 50);
    expect(result.verdict).toBe("Out-of-frame deletion");
    expect(result.typicalCondition).toBe("Duchenne");
    expect(result.frame).toContain("exon 44 and exon 51");
  });

  it("associates in-frame deletions with Becker", () => {
    const result = read(45, 47);
    expect(result.verdict).toBe("In-frame deletion");
    expect(result.typicalCondition).toBe("Becker");
    expect(result.notes).toEqual([]);
  });

  it("never words an association as a certainty", () => {
    for (const [start, end] of [
      [45, 50],
      [45, 47],
      [1, 79],
      [51, 58],
    ] as const) {
      expect(read(start, end).association).toMatch(/usually|varies/);
    }
  });

  it("makes no prediction when exon 1 or exon 79 is deleted", () => {
    expect(read(1, 2).typicalCondition).toBeNull();
    expect(read(78, 79).typicalCondition).toBeNull();
  });

  it("flags in-frame deletions whose join creates a stop signal", () => {
    const result = read(51, 58);
    expect(result.verdict).toMatch(/stop signal/);
    expect(result.typicalCondition).toBeNull();
  });

  it("cautions when an in-frame deletion reaches the ends of the protein", () => {
    expect(read(3, 4).notes.join(" ")).toMatch(/actin-binding end/);
    expect(read(45, 47).notes).toEqual([]);
  });

  it("cautions about very large in-frame deletions", () => {
    expect(read(10, 60).notes.join(" ")).toMatch(/large share/);
  });
});
