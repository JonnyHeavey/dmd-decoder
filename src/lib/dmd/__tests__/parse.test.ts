import { describe, expect, it } from "vitest";
import { InvalidDeletionError } from "../analysis";
import { describeDeletion, formatDeletion, parseDeletion } from "../parse";

describe("parseDeletion", () => {
  it.each([
    ["45-50", 45, 50],
    ["45–50", 45, 50],
    ["45 to 50", 45, 50],
    ["exons 45_50", 45, 50],
    ["del ex45-ex50", 45, 50],
    ["Deletion of exon 51", 51, 51],
    [" 7 ", 7, 7],
    ["50-45", 45, 50],
  ])("%s", (text, start, end) => {
    expect(parseDeletion(text)).toEqual({ start, end });
  });

  it("returns null for empty input", () => {
    expect(parseDeletion("  ")).toBeNull();
  });

  it.each(["abc", "1-2-3", "0-5", "45-80", "c.6439_7309del"])("rejects %s", (text) => {
    expect(() => parseDeletion(text)).toThrow(InvalidDeletionError);
  });
});

describe("formatting", () => {
  it("formats ranges and single exons", () => {
    expect(formatDeletion({ start: 45, end: 50 })).toBe("45-50");
    expect(formatDeletion({ start: 51, end: 51 })).toBe("51");
    expect(describeDeletion({ start: 45, end: 50 })).toBe("exons 45–50");
    expect(describeDeletion({ start: 51, end: 51 })).toBe("exon 51");
  });
});
