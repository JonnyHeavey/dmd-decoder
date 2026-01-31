import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { VisualizerContainer } from "../VisualizerContainer";

// Create mock functions that can be tracked
const mockSetDeletion = vi.fn();
const mockClearDeletion = vi.fn();

// Mock the hook with stateful behavior
vi.mock("@/lib/dmd/use-dmd-logic", () => ({
  useDmdLogic: () => ({
    exons: [
      { id: 1, length: 1, startPhase: 0, endPhase: 0 },
      { id: 2, length: 1, startPhase: 0, endPhase: 0 },
      { id: 3, length: 1, startPhase: 0, endPhase: 0 },
    ],
    deletedExons: new Set<number>(),
    setDeletion: mockSetDeletion,
    clearDeletion: mockClearDeletion,
    deletion: null,
    result: null,
  }),
}));

// Mock framer-motion to avoid animation issues in tests
vi.mock("framer-motion", async () => {
  const actual = await vi.importActual("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => false,
  };
});

describe("VisualizerContainer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders with data from hook", () => {
    render(<VisualizerContainer />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("does not show replay button when no deletion is applied", () => {
    render(<VisualizerContainer />);
    expect(screen.queryByRole("button", { name: /replay/i })).not.toBeInTheDocument();
  });

  it("renders the deletion input component", () => {
    render(<VisualizerContainer />);
    expect(screen.getByLabelText(/start exon/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/end exon/i)).toBeInTheDocument();
  });
});
