import { describe, expect, it } from "vitest";
import {
  analyseDeletion,
  type FrameOutcome,
  InvalidDeletionError,
  readJunction,
} from "../analysis";
import { EXON_COUNT, PROTEIN_LENGTH } from "../gene";
import { isStop } from "../genetic-code";

const letters = (codon: { bases: readonly { letter: string }[] }) =>
  codon.bases.map((b) => b.letter).join("");

describe("analyseDeletion", () => {
  // Well-documented deletions and the frame status reported for them in the
  // literature and the Leiden DMD database.
  it.each<[number, number, FrameOutcome, number]>([
    [45, 50, "out-of-frame", 871],
    [45, 47, "in-frame", 474],
    [45, 48, "in-frame", 660],
    [45, 55, "in-frame", 1779],
    [48, 50, "out-of-frame", 397],
    [49, 50, "out-of-frame", 211],
    [44, 44, "out-of-frame", 148],
    [45, 45, "out-of-frame", 176],
    [50, 50, "out-of-frame", 109],
    [51, 51, "out-of-frame", 233],
    [52, 52, "out-of-frame", 118],
    [53, 53, "out-of-frame", 212],
    [3, 7, "out-of-frame", 556],
    [46, 47, "out-of-frame", 298],
    [48, 48, "in-frame", 186],
  ])("exons %i-%i: %s, %i letters removed", (start, end, outcome, removed) => {
    const analysis = analyseDeletion({ start, end });
    expect(analysis.outcome).toBe(outcome);
    expect(analysis.removedNucleotides).toBe(removed);
  });

  it("agrees with the multiple-of-three rule for every interior deletion", () => {
    for (let start = 2; start < EXON_COUNT; start++) {
      for (let end = start; end < EXON_COUNT; end++) {
        const { outcome, remainder } = analyseDeletion({ start, end });
        expect(outcome).toBe(remainder === 0 ? "in-frame" : "out-of-frame");
      }
    }
  });

  it("makes no frame prediction when the first or last exon is removed", () => {
    expect(analyseDeletion({ start: 1, end: 5 })).toMatchObject({
      outcome: "start-removed",
      upstream: null,
      protein: null,
    });
    expect(analyseDeletion({ start: 70, end: 79 })).toMatchObject({
      outcome: "end-removed",
      downstream: null,
      protein: null,
    });
    expect(analyseDeletion({ start: 1, end: 79 }).outcome).toBe("all-removed");
  });

  it("rejects impossible ranges", () => {
    expect(() => analyseDeletion({ start: 0, end: 5 })).toThrow(InvalidDeletionError);
    expect(() => analyseDeletion({ start: 5, end: 80 })).toThrow(InvalidDeletionError);
    expect(() => analyseDeletion({ start: 50, end: 45 })).toThrow(InvalidDeletionError);
    expect(() => analyseDeletion({ start: 4.5, end: 6 })).toThrow(InvalidDeletionError);
  });

  describe("protein effect", () => {
    it("in-frame: removes exactly the deleted amino acids and keeps both ends", () => {
      const { protein } = analyseDeletion({ start: 45, end: 47 });
      expect(protein).toEqual({
        kind: "shortened",
        length: PROTEIN_LENGTH - 158,
        lostResidues: 158,
        missingFrom: 2147,
        missingTo: 2304,
        junctionResidueChanged: false,
      });
    });

    it("out-of-frame: stops shortly after the join", () => {
      // Exon 44 ends at c.6438 = codon 2146; the shifted frame in exon 51
      // reads 8 wrong amino acids and then hits a stop codon.
      const { protein } = analyseDeletion({ start: 45, end: 50 });
      expect(protein).toEqual({
        kind: "truncated",
        length: 2154,
        normalResidues: 2146,
        alteredResidues: 8,
      });
    });

    it("every out-of-frame deletion ends in a premature stop", () => {
      for (let start = 2; start < EXON_COUNT; start++) {
        for (let end = start; end < EXON_COUNT; end++) {
          const analysis = analyseDeletion({ start, end });
          if (analysis.outcome !== "out-of-frame") continue;
          expect(analysis.protein?.kind).toBe("truncated");
        }
      }
    });

    it("finds the in-frame deletions whose join itself spells a stop signal", () => {
      // The frame is preserved, yet the hybrid codon created at the join is a
      // stop codon, so the simple frame rule would mispredict these.
      const exceptions: string[] = [];
      for (let start = 2; start < EXON_COUNT; start++) {
        for (let end = start; end < EXON_COUNT; end++) {
          const analysis = analyseDeletion({ start, end });
          if (analysis.outcome === "in-frame" && analysis.protein?.kind === "truncated") {
            expect(analysis.protein.alteredResidues).toBe(0);
            exceptions.push(`${start}-${end}`);
          }
        }
      }
      expect(exceptions).toEqual([
        "2-19",
        "2-58",
        "2-77",
        "51-58",
        "51-77",
        "65-77",
        "67-77",
      ]);
    });
  });
});

describe("readJunction", () => {
  it("returns null when there is no junction", () => {
    expect(readJunction(analyseDeletion({ start: 1, end: 3 }))).toBeNull();
    expect(readJunction(analyseDeletion({ start: 77, end: 79 }))).toBeNull();
  });

  it("reads the real sequence across the exon 44 / exon 51 join", () => {
    const reading = readJunction(analyseDeletion({ start: 45, end: 50 }));
    if (!reading) throw new Error("expected a junction");

    expect(reading.joinIndex).toBe(3);
    expect(reading.spliced.slice(0, 3).map(letters)).toEqual(["TAT", "CTT", "AAG"]);
    expect(
      reading.spliced.slice(0, 3).flatMap((c) => c.bases.map((b) => b.exon)),
    ).toEqual(Array(9).fill(44));
    // After the join every letter comes from exon 51, regrouped.
    expect(reading.spliced[3]?.bases.map((b) => b.exon)).toEqual([51, 51, 51]);
    expect(reading.spliced[3]?.bases[0].position).toBe(7310);

    expect(reading.codonsToStop).toBe(8);
    const last = reading.spliced.at(-1);
    expect(last && isStop(last.translation)).toBe(true);
    expect(reading.spliced).toHaveLength(3 + 8 + 1);
  });

  it("shows the unchanged gene either side of where the downstream exon starts", () => {
    const reading = readJunction(analyseDeletion({ start: 45, end: 50 }));
    // Exon 51 starts one letter into a codon: that letter belongs to exon 50.
    if (!reading) throw new Error("expected a junction");
    const { normal, joinIndex } = reading;
    expect(normal[joinIndex]?.bases.map((b) => b.exon)).toEqual([50, 51, 51]);
    // Before it: the same number of words as the spliced row, from the end of
    // the deleted exons.
    expect(normal).toHaveLength(reading.spliced.length);
    expect(normal.slice(0, joinIndex).flatMap((c) => c.bases.map((b) => b.exon))).toEqual(
      Array(joinIndex * 3).fill(50),
    );
  });

  it("in-frame: the downstream exon is read exactly as normal", () => {
    const reading = readJunction(analyseDeletion({ start: 45, end: 47 }));
    if (!reading) throw new Error("expected a junction");
    const after = reading.spliced.slice(reading.joinIndex).map(letters);
    expect(after).toEqual(reading.normal.slice(reading.joinIndex).map(letters));
    expect(reading.spliced.some((c) => isStop(c.translation))).toBe(false);
  });

  it("limits the window but still reports the distance to the stop", () => {
    const reading = readJunction(analyseDeletion({ start: 51, end: 51 }), {
      lead: 2,
      window: 5,
    });
    expect(reading?.spliced).toHaveLength(7);
    expect(reading?.codonsToStop).toBe(32);
  });

  it("finds a stop for every interior deletion", () => {
    for (let start = 2; start < EXON_COUNT; start++) {
      for (let end = start; end < EXON_COUNT; end++) {
        expect(() => readJunction(analyseDeletion({ start, end }))).not.toThrow();
      }
    }
  });
});
