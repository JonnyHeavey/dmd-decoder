import { describe, expect, it } from "vitest";
import { analyseDeletion } from "../analysis";
import { interpret } from "../interpretation";

const read = (start: number, end: number) => interpret(analyseDeletion({ start, end }));

describe("interpret", () => {
  it("associates out-of-frame deletions with Duchenne", () => {
    const result = read(45, 50);
    expect(result.verdict).toBe("Out-of-frame deletion");
    expect(result.consequence).toMatch(/little or no dystrophin is usually made/);
    expect(result.why).toBe(
      "Exons 45–50 contain 871 letters: 290 three-letter words with 1 letter left over. That leftover pushes every word after the join out of step.",
    );
    expect(result.typicalCondition).toBe("Duchenne");
  });

  it("associates in-frame deletions with Becker", () => {
    const result = read(45, 47);
    expect(result.verdict).toBe("In-frame deletion");
    expect(result.consequence).toMatch(/usually still made, but shorter/);
    expect(result.why).toMatch(/exactly 158 three-letter words, with nothing left over/);
    expect(result.typicalCondition).toBe("Becker");
    expect(result.notes).toEqual([]);
  });

  it("never words an association as a certainty", () => {
    for (const [start, end] of [
      [45, 50],
      [45, 47],
      [1, 79],
      [1, 2],
      [51, 58],
    ] as const) {
      expect(read(start, end).association).toMatch(/usually|varies|specialist/);
    }
  });

  it("words a single exon in the singular", () => {
    expect(read(51, 51).why).toMatch(
      /^Exon 51 contains 233 letters: 77 three-letter words with 2 letters left over/,
    );
  });

  it("makes no prediction when exon 1 or exon 79 is deleted", () => {
    expect(read(1, 2).consequence).toBe("");
    expect(read(1, 2).why).toBe("");
    expect(read(1, 2).typicalCondition).toBeNull();
    expect(read(78, 79).typicalCondition).toBeNull();
  });

  it("flags in-frame deletions whose join creates a stop signal", () => {
    const result = read(51, 58);
    expect(result.verdict).toMatch(/creates a stop signal/);
    expect(result.consequence).toMatch(/specialist/);
    expect(result.typicalCondition).toBeNull();
    expect(result.association).not.toMatch(/Duchenne|Becker/);
  });

  it("cautions when an in-frame deletion reaches the ends of the protein", () => {
    expect(read(3, 4).notes.join(" ")).toMatch(/scaffold-gripping end/);
    expect(read(45, 47).notes).toEqual([]);
  });
});
