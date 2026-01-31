import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ReplayButton } from "../ReplayButton";

describe("ReplayButton", () => {
  it("should render with replay icon and text", () => {
    render(<ReplayButton onClick={() => {}} />);
    
    expect(screen.getByRole("button", { name: /replay deletion animation/i })).toBeInTheDocument();
    expect(screen.getByText("Replay Animation")).toBeInTheDocument();
  });

  it("should call onClick when clicked", () => {
    const handleClick = vi.fn();
    
    render(<ReplayButton onClick={handleClick} />);
    
    const button = screen.getByRole("button", { name: /replay deletion animation/i });
    fireEvent.click(button);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("should be disabled when disabled prop is true", () => {
    render(<ReplayButton onClick={() => {}} disabled={true} />);
    
    const button = screen.getByRole("button", { name: /replay deletion animation/i });
    expect(button).toBeDisabled();
  });

  it("should not call onClick when disabled and clicked", () => {
    const handleClick = vi.fn();
    
    render(<ReplayButton onClick={handleClick} disabled={true} />);
    
    const button = screen.getByRole("button", { name: /replay deletion animation/i });
    fireEvent.click(button);
    
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("should be enabled by default", () => {
    render(<ReplayButton onClick={() => {}} />);
    
    const button = screen.getByRole("button", { name: /replay deletion animation/i });
    expect(button).not.toBeDisabled();
  });
});
