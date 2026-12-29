import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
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

  it("shows the real letters at the join, ending in a stop signal", () => {
    visit("?del=45-50");
    render(<Decoder />);
    const step = screen
      .getByRole("heading", { name: "How the message is read" })
      .closest("section");
    if (!step) throw new Error("step 2 missing");
    expect(within(step).getByText("STOP")).toBeVisible();
    expect(within(step).getByText(/exon 44 runs straight into exon 51/)).toBeVisible();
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
