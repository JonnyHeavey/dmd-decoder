import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Decoder } from "../decoder";

function visit(search: string) {
  window.history.replaceState(null, "", `/${search}`);
}

describe("Decoder", () => {
  beforeEach(() => visit(""));

  it("shows only the tool before a deletion is chosen", () => {
    render(<Decoder />);
    expect(
      screen.getByRole("heading", { name: "Which exons are deleted?" }),
    ).toBeVisible();
    expect(screen.queryByRole("heading", { name: /^Why:/ })).not.toBeInTheDocument();
  });

  it("gives the outcome first, in plain words and as a picture, then the reasons", () => {
    visit("?del=45-47");
    render(<Decoder />);
    const result = screen
      .getByRole("heading", {
        name: "Dystrophin is usually still made, but shorter than normal",
      })
      .closest("section");
    if (!result) throw new Error("result missing");

    expect(
      within(result).getByText(/This is called an in-frame deletion\./),
    ).toBeVisible();
    expect(within(result).getByRole("link", { name: "What that means" })).toHaveAttribute(
      "href",
      "/key-terms#frame",
    );
    expect(within(result).getAllByText("Full-length dystrophin")[0]).toBeVisible();
    expect(within(result).getByText("Expected with this deletion")).toBeVisible();
    // The reasoning lives below, not in the result.
    expect(within(result).queryByText(/three-letter words/)).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Why: the missing letters divide exactly into threes",
      }),
    ).toBeVisible();
    expect(screen.getByText(/Exons 45–47 hold 474 letters/)).toHaveTextContent(
      "= 158 words, with nothing left over",
    );
  });

  it("puts the not-a-diagnosis caveat with the result", () => {
    visit("?del=45-50");
    render(<Decoder />);
    const result = screen
      .getByRole("heading", { name: "Little or no dystrophin is usually made" })
      .closest("section");
    if (!result) throw new Error("result missing");
    expect(within(result).getByText(/rule of thumb, not a diagnosis/)).toBeVisible();
    expect(
      within(result).getByRole("link", { name: "What this tool cannot tell you" }),
    ).toHaveAttribute("href", "/about#limits");
  });

  it("restores a deletion from the URL", () => {
    visit("?del=45-50");
    render(<Decoder />);
    expect(
      screen.getByRole("heading", { name: "Little or no dystrophin is usually made" }),
    ).toBeVisible();
    expect(screen.getByLabelText("From exon")).toHaveValue("45");
    expect(screen.getByLabelText("To exon")).toHaveValue("50");
    expect(screen.getByText(/usually associated with Duchenne/)).toBeVisible();
  });

  it("ignores a nonsense URL parameter", () => {
    visit("?del=banana");
    render(<Decoder />);
    expect(screen.queryByRole("heading", { name: /^Why:/ })).not.toBeInTheDocument();
  });

  it("analyses an example and writes it to the URL", async () => {
    const user = userEvent.setup();
    render(<Decoder />);

    await user.click(screen.getByRole("button", { name: "45–47" }));

    expect(
      screen.getByRole("heading", {
        name: "Dystrophin is usually still made, but shorter than normal",
      }),
    ).toBeVisible();
    expect(window.location.search).toBe("?del=45-47");
    expect(screen.getByText(/Exons 45–47 hold 474 letters/)).toBeVisible();
  });

  it("shows nothing for typed exon numbers until asked", async () => {
    const user = userEvent.setup();
    render(<Decoder />);

    await user.type(screen.getByLabelText("From exon"), "51");
    // Long enough for any wait-for-a-pause behaviour to have fired.
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(screen.queryByRole("heading", { name: /^Why:/ })).not.toBeInTheDocument();
    expect(window.location.search).toBe("");

    await user.click(screen.getByRole("button", { name: "Decode" }));
    expect(
      screen.getByRole("heading", { name: "Little or no dystrophin is usually made" }),
    ).toBeVisible();
    expect(window.location.search).toBe("?del=51");
  });

  it("only offers to decode when the boxes differ from what is shown", async () => {
    const user = userEvent.setup();
    visit("?del=45-50");
    render(<Decoder />);
    const decode = screen.getByRole("button", { name: "Decode" });
    expect(decode).toBeDisabled();

    const last = screen.getByLabelText("To exon");
    await user.clear(last);
    await user.type(last, "52");
    expect(decode).toBeEnabled();

    await user.click(decode);
    expect(window.location.search).toBe("?del=45-52");
    expect(decode).toBeDisabled();
  });

  it("has nothing to decode while the boxes are empty", () => {
    render(<Decoder />);
    expect(screen.getByRole("button", { name: "Decode" })).toBeDisabled();
  });

  it("shows the result when Enter is pressed in a box", async () => {
    const user = userEvent.setup();
    render(<Decoder />);
    await user.type(screen.getByLabelText("From exon"), "45");
    await user.type(screen.getByLabelText("To exon"), "47{Enter}");
    expect(window.location.search).toBe("?del=45-47");
  });

  it("reports an out-of-range exon without changing the result", async () => {
    const user = userEvent.setup();
    visit("?del=45-50");
    render(<Decoder />);

    const last = screen.getByLabelText("To exon");
    await user.clear(last);
    await user.type(last, "99{Enter}");

    expect(screen.getByRole("alert")).toHaveTextContent("exons 1 to 79");
    expect(window.location.search).toBe("?del=45-50");
  });

  it("clears the deletion", async () => {
    const user = userEvent.setup();
    visit("?del=45-50");
    render(<Decoder />);

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(
      screen.queryByRole("heading", { name: "Little or no dystrophin is usually made" }),
    ).not.toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  describe("step 2", () => {
    // jsdom has no layout, so give the step a width to choose its window from.
    beforeEach(() => {
      vi.stubGlobal(
        "ResizeObserver",
        class {
          constructor(private callback: ResizeObserverCallback) {}
          observe() {
            this.callback(
              [{ contentRect: { width: 800 } } as ResizeObserverEntry],
              this as unknown as ResizeObserver,
            );
          }
          unobserve() {}
          disconnect() {}
        },
      );
    });
    afterEach(() => vi.unstubAllGlobals());

    const openLetters = () =>
      userEvent.click(
        screen.getByRole("button", { name: "See the actual letters at the join" }),
      );

    it("keeps the letters folded away until asked for", async () => {
      visit("?del=45-50");
      render(<Decoder />);
      expect(
        screen.queryByRole("heading", { name: "How the letters are read at the join" }),
      ).not.toBeInTheDocument();
      await openLetters();
      expect(await step2().findByText("end of exon 44")).toBeVisible();
    });

    const step2 = () => {
      const step = screen
        .getByRole("heading", { name: "How the letters are read at the join" })
        .closest("section");
      if (!step) throw new Error("step 2 missing");
      return within(step);
    };

    it("shows the real letters at the join, marked wrong up to the stop signal", async () => {
      visit("?del=45-50");
      render(<Decoder />);
      await openLetters();
      expect(await step2().findByText("end of exon 44")).toBeVisible();
      expect(step2().getByText("end of exon 50")).toBeVisible();
      expect(step2().getByText("wrong words")).toBeVisible();
      expect(step2().getByText("Same letters, grouped differently.")).toBeVisible();
    });

    it("says how far away the stop signal is when it is off the edge", async () => {
      visit("?del=51");
      render(<Decoder />);
      await openLetters();
      expect(
        await step2().findByText(/more words until the cell reaches a stop signal/),
      ).toBeVisible();
      expect(step2().queryByText("STOP")).not.toBeInTheDocument();
    });

    it("keeps amino acids out of the way until asked for", async () => {
      const user = userEvent.setup();
      visit("?del=45-47");
      render(<Decoder />);
      await openLetters();
      expect(await step2().findByText("Same letters, same grouping.")).toBeVisible();
      expect(step2().queryByText("Lys")).not.toBeInTheDocument();

      await user.click(step2().getByLabelText("Show amino acids"));
      expect(step2().getAllByText("Lys").length).toBeGreaterThan(0);
    });
  });

  it("says what the map colours mean", () => {
    render(<Decoder />);
    expect(
      screen.getByText(/coloured by the part of dystrophin each one codes for/),
    ).toBeVisible();
    expect(screen.getByText("Membrane anchor")).toBeVisible();
  });

  it("gives the reasons as the idea, the sum, then what follows from it", () => {
    visit("?del=45-50");
    render(<Decoder />);
    expect(
      screen.getByRole("heading", {
        name: "Why: the missing letters do not divide into threes",
      }),
    ).toBeVisible();
    expect(screen.getByText(/reads the gene’s letters three at a time/)).toBeVisible();
    expect(screen.getByText(/Exons 45–50 hold 871 letters/)).toHaveTextContent(
      "= 290 words, with 1 letter left over",
    );
    expect(screen.getByText(/That one leftover letter shifts every word/)).toBeVisible();
  });

  it("sets up the puzzle before showing it", () => {
    visit("?del=45-50");
    render(<Decoder />);
    const puzzle = screen
      .getByRole("heading", { name: "How the exons fit together" })
      .closest("section");
    if (!puzzle) throw new Error("puzzle missing");
    expect(within(puzzle).getByText(/every neighbour fits/)).toBeVisible();
    expect(
      within(puzzle).getByText(/exon 44 has to join exon 51. They were never neighbours/),
    ).toBeVisible();
  });

  it("ends by naming where to go next", () => {
    visit("?del=45-50");
    render(<Decoder />);
    const next = screen
      .getByRole("heading", { name: "Where to go from here" })
      .closest("section");
    if (!next) throw new Error("ending missing");
    expect(within(next).getByText(/for a particular person/)).toBeVisible();
    for (const name of [
      "Muscular Dystrophy UK",
      "Duchenne UK",
      "Parent Project Muscular Dystrophy",
      "World Duchenne Organization",
    ]) {
      expect(within(next).getByRole("link", { name })).toBeVisible();
    }
    expect(within(next).getByRole("link", { name: "Key terms" })).toHaveAttribute(
      "href",
      "/key-terms",
    );
  });

  it("draws the out-of-frame picture to match its words", async () => {
    const user = userEvent.setup();
    visit("?del=45-50");
    render(<Decoder />);
    expect(screen.getByText("Little or none")).toBeVisible();
    const detail = screen.getByText("never coded for");
    expect(detail).not.toBeVisible();
    await user.click(screen.getByText("Why is it not just a shorter protein?"));
    expect(detail).toBeVisible();
  });

  it("says the tool only covers whole-exon deletions, at the input", () => {
    render(<Decoder />);
    expect(screen.getByText(/Whole-exon deletions only\./)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "What this does not cover" }),
    ).toHaveAttribute("href", "/about#limits");
  });

  it("offers a way back to the input from the end of a result", async () => {
    const user = userEvent.setup();
    visit("?del=45-50");
    render(<Decoder />);
    await user.click(screen.getByRole("button", { name: "Try another deletion" }));
    expect(screen.getByLabelText("From exon")).toHaveFocus();
  });

  it("reassures when a prediction might not match a diagnosis", () => {
    visit("?del=45-50");
    render(<Decoder />);

    expect(
      screen.getByText(/does not match the diagnosis you have been given/),
    ).toBeVisible();
    expect(
      screen.queryByText(/Both are muscle-weakening conditions/),
    ).not.toBeInTheDocument();
  });

  it("does not talk about matching a diagnosis when it names no condition", () => {
    visit("?del=1-3");
    render(<Decoder />);
    expect(screen.queryByText(/does not match the diagnosis/)).not.toBeInTheDocument();
  });

  it("starts with the plain picture and reveals detail on request", async () => {
    const user = userEvent.setup();
    visit("?del=45-47");
    render(<Decoder />);

    // Exact positions are behind "More about the protein".
    const figure = screen.getByText(/positions 2,147–2,304/);
    expect(figure).not.toBeVisible();
    await user.click(screen.getByText("More about the protein"));
    expect(figure).toBeVisible();
  });

  it("makes no frame prediction when exon 1 is deleted", () => {
    visit("?del=1-3");
    render(<Decoder />);
    expect(
      screen.getByRole("heading", { name: "No general prediction for this deletion" }),
    ).toBeVisible();
    expect(screen.queryByRole("heading", { name: /^Why:/ })).not.toBeInTheDocument();
  });
});
