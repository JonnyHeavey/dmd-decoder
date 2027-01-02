import { describe, expect, it } from "vitest";
import { analyseDeletion } from "../analysis";
import { interpret } from "../interpretation";

const read = (start: number, end: number) => interpret(analyseDeletion({ start, end }));

describe("interpret", () => {
  it("associates out-of-frame deletions with Duchenne", () => {
    const result = read(45, 50);
    expect(result.headline).toBe("Little or no dystrophin is usually made");
    expect(result.term).toBe("This is called an out-of-frame deletion.");
    expect(result.why).toBe(
      "That one leftover letter shifts every word after the join, so the rest of the instructions are misread until the cell reaches a stop signal.",
    );
    expect(result.association).toMatch(/usually associated with Duchenne/);
    expect(result.typicalCondition).toBe("Duchenne");
  });

  it("associates in-frame deletions with Becker", () => {
    const result = read(45, 47);
    expect(result.headline).toBe(
      "Dystrophin is usually still made, but shorter than normal",
    );
    expect(result.term).toBe("This is called an in-frame deletion.");
    expect(result.why).toMatch(/^Nothing is left over/);
    expect(result.association).toMatch(/usually associated with Becker/);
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

  it("words the leftover to match how many letters are left", () => {
    expect(read(51, 51).why).toMatch(/^Those two leftover letters shift/);
  });

  it("never words a headline as a certainty", () => {
    expect(read(45, 50).headline).toMatch(/usually/);
    expect(read(45, 47).headline).toMatch(/usually/);
  });

  it("makes no prediction when exon 1 or exon 79 is deleted", () => {
    expect(read(1, 2).headline).toBe("No general prediction for this deletion");
    expect(read(1, 2).term).toBe("");
    expect(read(1, 2).why).toBe("");
    expect(read(1, 2).typicalCondition).toBeNull();
    expect(read(78, 79).typicalCondition).toBeNull();
  });

  it("flags in-frame deletions whose join creates a stop signal", () => {
    const result = read(51, 58);
    expect(result.headline).toMatch(/stop signal/);
    expect(result.summary).toMatch(/specialist/);
    expect(result.typicalCondition).toBeNull();
    expect(result.association).not.toMatch(/Duchenne|Becker/);
  });

  it("cautions when an in-frame deletion reaches the ends of the protein", () => {
    expect(read(3, 4).notes.join(" ")).toMatch(/scaffold-gripping end/);
    expect(read(45, 47).notes).toEqual([]);
  });
});
