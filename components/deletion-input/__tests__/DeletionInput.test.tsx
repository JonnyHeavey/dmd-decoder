import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { DeletionInput } from "../DeletionInput";

describe("DeletionInput", () => {
  it("renders input fields and buttons", () => {
    render(
      <DeletionInput
        onApply={vi.fn()}
        onClear={vi.fn()}
        currentDeletion={null}
      />
    );
    expect(screen.getByLabelText(/Start Exon/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/End Exon/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Apply Deletion/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Clear/i })).toBeInTheDocument();
  });

  it("calls onApply with valid integers", () => {
    const onApply = vi.fn();
    render(
      <DeletionInput
        onApply={onApply}
        onClear={vi.fn()}
        currentDeletion={null}
      />
    );

    fireEvent.change(screen.getByLabelText(/Start Exon/i), { target: { value: "45" } });
    fireEvent.change(screen.getByLabelText(/End Exon/i), { target: { value: "50" } });
    fireEvent.click(screen.getByRole("button", { name: /Apply Deletion/i }));

    expect(onApply).toHaveBeenCalledWith(45, 50);
  });

  it("shows error for invalid range (start > end)", () => {
    const onApply = vi.fn();
    render(
      <DeletionInput
        onApply={onApply}
        onClear={vi.fn()}
        currentDeletion={null}
      />
    );

    fireEvent.change(screen.getByLabelText(/Start Exon/i), { target: { value: "50" } });
    fireEvent.change(screen.getByLabelText(/End Exon/i), { target: { value: "45" } });
    fireEvent.click(screen.getByRole("button", { name: /Apply Deletion/i }));

    expect(onApply).not.toHaveBeenCalled();
    expect(screen.getByText(/Invalid range/i)).toBeInTheDocument();
  });

  it("shows error for out of bounds values", () => {
     const onApply = vi.fn();
     render(
       <DeletionInput
         onApply={onApply}
         onClear={vi.fn()}
         currentDeletion={null}
       />
     );
 
     fireEvent.change(screen.getByLabelText(/Start Exon/i), { target: { value: "0" } });
     fireEvent.change(screen.getByLabelText(/End Exon/i), { target: { value: "10" } });
     fireEvent.click(screen.getByRole("button", { name: /Apply Deletion/i }));
 
     expect(onApply).not.toHaveBeenCalled();
     expect(screen.getByText(/out of bounds/i)).toBeInTheDocument();
   });

  it("syncs with currentDeletion prop", () => {
    render(
      <DeletionInput
        onApply={vi.fn()}
        onClear={vi.fn()}
        currentDeletion={{ start: 10, end: 20 }}
      />
    );
    expect(screen.getByLabelText(/Start Exon/i)).toHaveValue(10);
    expect(screen.getByLabelText(/End Exon/i)).toHaveValue(20);
  });

  it("calls onClear and clears inputs", () => {
    const onClear = vi.fn();
    render(
      <DeletionInput
        onApply={vi.fn()}
        onClear={onClear}
        currentDeletion={{ start: 10, end: 20 }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }));
    expect(onClear).toHaveBeenCalled();
    expect(screen.getByLabelText(/Start Exon/i)).toHaveValue(null); // Type number input value becomes null/empty
    expect(screen.getByLabelText(/End Exon/i)).toHaveValue(null);
  });
});
