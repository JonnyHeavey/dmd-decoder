import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import KeyTerms from "../page";

describe("The key terms page", () => {
  it("explains each background idea once, under its own heading", () => {
    render(<KeyTerms />);
    for (const name of [
      "What is the DMD gene?",
      "What is an exon?",
      "How is a gene read?",
      "What do in-frame and out-of-frame mean?",
      "How does the tool draw exons?",
      "What are Duchenne and Becker?",
    ]) {
      expect(screen.getByRole("heading", { name })).toBeVisible();
    }
    expect(screen.getByRole("link", { name: /Back to the tool/ })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("draws each edge shape with the real letters, and a pair that does not fit", () => {
    render(<KeyTerms />);
    expect(screen.getByText(/Exon 44 ends exactly at the end of a word/)).toBeVisible();
    expect(
      screen.getByText(
        /Exon 50 ends one letter into a word. Exon 51 begins with the two letters that finish it/,
      ),
    ).toBeVisible();
    expect(
      screen.getByText(
        /Exon 45 ends two letters into a word. Exon 46 begins with the one letter that finishes it/,
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("img", {
        name: /Exon 50 ends with T, the start of a word, and exon 51 begins with CT, which finishes it/,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("img", {
        name: /Exon 44 next to exon 51. Their edges do not fit/,
      }),
    ).toBeVisible();
  });

  it("keeps the rule's limits attached to its definition", () => {
    render(<KeyTerms />);
    expect(screen.getByText(/roughly\s+nine out of ten people/)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "what the tool cannot tell you" }),
    ).toHaveAttribute("href", "/about#limits");
  });
});
