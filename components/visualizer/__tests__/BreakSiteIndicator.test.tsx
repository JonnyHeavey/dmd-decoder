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
        // Neutral slate color
        expect(container.innerHTML).toContain("#475569");
    });

    it("renders mismatch indicator correctly", () => {
        const { container } = render(
            <Wrapper>
                <BreakSiteIndicator isMatch={false} startX={10} endX={50} />
            </Wrapper>
        );
        
        const g = container.querySelector("g");
        expect(g).toHaveClass("mismatch");
        
        // Neutral slate color
        expect(container.innerHTML).toContain("#475569");
        // Warning text
        expect(container.textContent).toContain("!");
    });
});
