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
      "What are Duchenne and Becker?",
    ]) {
      expect(screen.getByRole("heading", { name })).toBeVisible();
    }
    expect(screen.getByRole("link", { name: /Back to the tool/ })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("keeps the rule's limits attached to its definition", () => {
    render(<KeyTerms />);
    expect(screen.getByText(/roughly\s+nine out of ten people/)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "what the tool cannot tell you" }),
    ).toHaveAttribute("href", "/about#limits");
  });
});
