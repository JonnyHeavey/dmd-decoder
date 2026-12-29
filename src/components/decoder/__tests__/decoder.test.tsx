import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Decoder } from "../decoder";

function visit(search: string) {
  window.history.replaceState(null, "", `/${search}`);
}

describe("Decoder", () => {
  beforeEach(() => visit(""));

  it("explains the idea before a deletion is chosen", () => {
    render(<Decoder />);
    expect(screen.getByRole("heading", { name: "The idea in one minute" })).toBeVisible();
    expect(screen.queryByText(/Step 1/)).not.toBeInTheDocument();
  });

  it("keeps the explainer within reach, folded away, once a result is showing", async () => {
    const user = userEvent.setup();
    visit("?del=45-50");
    render(<Decoder />);

    expect(
      screen.queryByRole("heading", { name: "The idea in one minute" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Remove a whole word")).not.toBeVisible();

    await user.click(screen.getByText("New to this?"));
    expect(screen.getByText("Remove a whole word")).toBeVisible();
  });

  it("puts the not-a-diagnosis caveat with the result", () => {
    visit("?del=45-50");
    render(<Decoder />);
    const result = screen
      .getByRole("heading", { name: "Out-of-frame deletion" })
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
    expect(screen.getByRole("heading", { name: "Out-of-frame deletion" })).toBeVisible();
    expect(screen.getByLabelText("First deleted exon")).toHaveValue("45");
    expect(screen.getByLabelText("Last deleted exon")).toHaveValue("50");
    expect(screen.getByText(/usually associated with Duchenne/)).toBeVisible();
  });

  it("ignores a nonsense URL parameter", () => {
    visit("?del=banana");
    render(<Decoder />);
    expect(screen.getByRole("heading", { name: "The idea in one minute" })).toBeVisible();
  });

  it("analyses an example and writes it to the URL", async () => {
    const user = userEvent.setup();
    render(<Decoder />);

    await user.click(screen.getByRole("button", { name: "45–47" }));

    expect(screen.getByRole("heading", { name: "In-frame deletion" })).toBeVisible();
    expect(window.location.search).toBe("?del=45-47");
    expect(screen.getByText("158 words")).toBeVisible();
    expect(screen.getByText("nothing left over")).toBeVisible();
  });

  it("analyses typed exon numbers once typing pauses", async () => {
    const user = userEvent.setup();
    render(<Decoder />);

    await user.type(screen.getByLabelText("First deleted exon"), "51");

    expect(
      await screen.findByRole("heading", { name: "Out-of-frame deletion" }),
    ).toBeVisible();
    expect(window.location.search).toBe("?del=51");
  });

  it("reports an out-of-range exon without changing the result", async () => {
    const user = userEvent.setup();
    visit("?del=45-50");
    render(<Decoder />);

    const last = screen.getByLabelText("Last deleted exon");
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
      screen.queryByRole("heading", { name: "Out-of-frame deletion" }),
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

    const step2 = () => {
      const step = screen
        .getByRole("heading", { name: "How the message is read" })
        .closest("section");
      if (!step) throw new Error("step 2 missing");
      return within(step);
    };

    it("shows the real letters at the join, marked wrong up to the stop signal", async () => {
      visit("?del=45-50");
      render(<Decoder />);
      expect(
        await step2().findByText(/exon 44 runs straight into exon 51/),
      ).toBeVisible();
      expect(step2().getByText("wrong words")).toBeVisible();
      expect(step2().getByText("Same letters, grouped differently.")).toBeVisible();
    });

    it("says how far away the stop signal is when it is off the edge", async () => {
      visit("?del=51");
      render(<Decoder />);
      expect(
        await step2().findByText(/more words until the cell reaches a stop signal/),
      ).toBeVisible();
      expect(step2().queryByText("STOP")).not.toBeInTheDocument();
    });

    it("keeps amino acids out of the way until asked for", async () => {
      const user = userEvent.setup();
      visit("?del=45-47");
      render(<Decoder />);
      expect(await step2().findByText("Same letters, same grouping.")).toBeVisible();
      expect(step2().queryByText("Lys")).not.toBeInTheDocument();

      await user.click(step2().getByLabelText("Show amino acids"));
      expect(step2().getAllByText("Lys").length).toBeGreaterThan(0);
    });
  });

  it("starts with the plain picture and reveals detail on request", async () => {
    const user = userEvent.setup();
    visit("?del=45-47");
    render(<Decoder />);

    // Step 3: exact positions are behind "Show the numbers".
    const figure = screen.getByText(/positions 2,147–2,304/);
    expect(figure).not.toBeVisible();
    await user.click(screen.getByText("Show the numbers"));
    expect(figure).toBeVisible();
  });

  it("makes no frame prediction when exon 1 is deleted", () => {
    visit("?del=1-3");
    render(<Decoder />);
    expect(
      screen.getByRole("heading", { name: "Reading-frame rule does not apply" }),
    ).toBeVisible();
    expect(screen.queryByText(/Step 1/)).not.toBeInTheDocument();
  });
});
