import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { BreakSiteIndicator } from "../BreakSiteIndicator";

describe("BreakSiteIndicator", () => {
    // Helper to test SVG content
    const Wrapper = ({ children }: { children: React.ReactNode }) => (
        <svg>{children}</svg>
    );

    it("renders match indicator correctly", () => {
        const { container } = render(
            <Wrapper>
                <BreakSiteIndicator isMatch={true} startX={10} endX={50} />
            </Wrapper>
        );
        
        const g = container.querySelector("g");
        expect(g).toHaveClass("match");
        
        // Assertions for SVG elements specific to match
        // Green color
        expect(container.innerHTML).toContain("#16a34a");
    });

    it("renders mismatch indicator correctly", () => {
        const { container } = render(
            <Wrapper>
                <BreakSiteIndicator isMatch={false} startX={10} endX={50} />
            </Wrapper>
        );
        
        const g = container.querySelector("g");
        expect(g).toHaveClass("mismatch");
        
        // Red color
        expect(container.innerHTML).toContain("#dc2626");
        // Warning text
        expect(container.textContent).toContain("!");
    });
});
