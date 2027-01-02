import { describe, expect, it } from "vitest";
import { readBoundary } from "../boundary";

const spell = (letters: readonly { letter: string }[]) =>
  letters.map(({ letter }) => letter).join("");

describe("readBoundary", () => {
  it("reads a boundary that falls between two words", () => {
    const boundary = readBoundary(44, 45);
    expect(spell(boundary.before)).toHaveLength(6);
    expect(spell(boundary.after)).toHaveLength(6);
    expect(boundary.unfinishedWord).toBeNull();
    expect(boundary.finishedWord).toBeNull();
    expect(boundary.fits).toBe(true);
  });

  it("reads a word that starts in one exon and finishes in the next", () => {
    // Exon 50 ends one letter into a word; exon 51 supplies the other two.
    const boundary = readBoundary(50, 51);
    expect(spell(boundary.before)).toBe("GGAGCCT");
    expect(spell(boundary.after)).toBe("CTCCTACT");
    expect(boundary.unfinishedWord).toBe(boundary.finishedWord);
    expect(boundary.before.at(-1)?.word).toBe(boundary.after[0]?.word);
    expect(boundary.fits).toBe(true);
  });

  it("covers a flat, a pointed and a notched edge with the examples the page uses", () => {
    expect(readBoundary(44, 45).left.endPhase).toBe(0);
    expect(readBoundary(50, 51).left.endPhase).toBe(1);
    expect(readBoundary(45, 46).left.endPhase).toBe(2);
  });

  it("shows letters left without the start of their word when exons are removed", () => {
    // Without exons 45-50, exon 44 meets exon 51.
    const boundary = readBoundary(44, 51);
    expect(boundary.fits).toBe(false);
    expect(boundary.unfinishedWord).toBeNull();
    expect(boundary.finishedWord).not.toBeNull();
    expect(
      spell(boundary.after.filter(({ word }) => word === boundary.finishedWord)),
    ).toBe("CT");
  });

  it("keeps the words in step when the edges match after a deletion", () => {
    expect(readBoundary(44, 48).fits).toBe(true);
  });
});
