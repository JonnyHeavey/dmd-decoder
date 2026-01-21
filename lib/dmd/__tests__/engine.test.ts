import { describe, it, expect } from "vitest";
import { generateGeneMap, getDiagnosis } from "../core";
import { DMD_EXON_LENGTHS } from "../exon-data";

describe("DMD Engine Core Logic", () => {
  const geneMap = generateGeneMap(DMD_EXON_LENGTHS);

  describe("Data Integrity (Anchor Points)", () => {
    it("Exon 44 should end with phase 1", () => {
      // Exon 44 is at index 43
      expect(geneMap[43].id).toBe(44);
      expect(geneMap[43].endPhase).toBe(1);
    });

    it("Exon 50 should end with phase 2", () => {
      // Exon 50 is at index 49
      expect(geneMap[49].id).toBe(50);
      expect(geneMap[49].endPhase).toBe(2);
    });

    it("should have 79 exons", () => {
      expect(geneMap.length).toBe(79);
    });
  });

  describe("Medical Truth Validation Cases", () => {
    it("Del 45-50 -> Duchenne (Out-of-Frame) - Classic Duchenne", () => {
      const result = getDiagnosis({ start: 45, end: 50 }, geneMap);
      expect(result.diagnosis).toBe("Duchenne");
      expect(result.frameStatus).toBe("Out-of-Frame");
    });

    it("Del 45-47 -> Becker (In-Frame) - Classic Becker", () => {
      const result = getDiagnosis({ start: 45, end: 47 }, geneMap);
      expect(result.diagnosis).toBe("Becker");
      expect(result.frameStatus).toBe("In-Frame");
    });

    it("Del 51 -> Duchenne (Out-of-Frame) - Exon Skip Target", () => {
      const result = getDiagnosis({ start: 51, end: 51 }, geneMap);
      expect(result.diagnosis).toBe("Duchenne");
      expect(result.frameStatus).toBe("Out-of-Frame");
    });

    it("Del 45-51 -> Becker (In-Frame) - Exon Skipping Therapy", () => {
      const result = getDiagnosis({ start: 45, end: 51 }, geneMap);
      expect(result.diagnosis).toBe("Becker");
      expect(result.frameStatus).toBe("In-Frame");
    });
  });

  describe("Boundary Logic", () => {
    it("Deletion including Exon 1 should be Duchenne", () => {
      const result = getDiagnosis({ start: 1, end: 5 }, geneMap);
      expect(result.diagnosis).toBe("Duchenne");
    });

    it("Deletion including Exon 79 should be Duchenne", () => {
      const result = getDiagnosis({ start: 70, end: 79 }, geneMap);
      expect(result.diagnosis).toBe("Duchenne");
    });
  });

  describe("Input Validation", () => {
    it("should throw error if start > end", () => {
      expect(() => getDiagnosis({ start: 50, end: 40 }, geneMap)).toThrow();
    });

    it("should throw error if out of bounds", () => {
      expect(() => getDiagnosis({ start: 0, end: 5 }, geneMap)).toThrow();
      expect(() => getDiagnosis({ start: 5, end: 80 }, geneMap)).toThrow();
    });

    it("should throw error if not integers", () => {
      expect(() => getDiagnosis({ start: 4.5, end: 5 }, geneMap)).toThrow();
    });
  });
});
