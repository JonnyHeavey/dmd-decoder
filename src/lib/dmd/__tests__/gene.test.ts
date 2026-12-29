import { describe, expect, it } from "vitest";
import { CODING_LENGTH, EXON_COUNT, EXONS, getExon, PROTEIN_LENGTH } from "../gene";
import { CODING_SEQUENCE } from "../reference.generated";

describe("DMD reference (NM_004006.3)", () => {
  it("has 79 exons covering an 11,058-nucleotide coding sequence", () => {
    expect(EXON_COUNT).toBe(79);
    expect(CODING_LENGTH).toBe(11058);
    expect(PROTEIN_LENGTH).toBe(3685);
  });

  it("starts with ATG and ends with a stop codon", () => {
    expect(CODING_SEQUENCE.slice(0, 3)).toBe("ATG");
    expect(["TAA", "TAG", "TGA"]).toContain(CODING_SEQUENCE.slice(-3));
  });

  it("has contiguous exon coding ranges", () => {
    EXONS.forEach((exon, i) => {
      const previous = EXONS[i - 1];
      expect(exon.codingStart).toBe(previous ? previous.codingEnd + 1 : 1);
      if (previous) expect(exon.startPhase).toBe(previous.endPhase);
    });
    expect(EXONS.at(-1)?.codingEnd).toBe(CODING_LENGTH);
  });

  // Published c. coordinates of exons targeted by exon-skipping research,
  // which makes them among the most widely reproduced figures for this gene.
  it.each([
    [1, 1, 31],
    [2, 32, 93],
    [44, 6291, 6438],
    [45, 6439, 6614],
    [50, 7201, 7309],
    [51, 7310, 7542],
    [53, 7661, 7872],
    [79, 11047, 11058],
  ])("exon %i spans c.%i-%i", (number, start, end) => {
    const exon = getExon(number);
    expect([exon.codingStart, exon.codingEnd]).toEqual([start, end]);
  });

  it("derives phases from position within the codon", () => {
    expect(getExon(1).startPhase).toBe(0);
    expect(getExon(1).endPhase).toBe(1); // 31 coding letters: 10 codons + 1
    expect(getExon(44).endPhase).toBe(0);
    expect(getExon(50).endPhase).toBe(1);
    expect(getExon(51).startPhase).toBe(1);
    expect(getExon(79).endPhase).toBe(0);
  });
});
