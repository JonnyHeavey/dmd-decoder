import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { DiagnosisPanel } from "../DiagnosisPanel";
import { DiagnosisResult } from "@/lib/dmd/types";

describe("DiagnosisPanel", () => {
    const mockDuchenne: DiagnosisResult = {
        diagnosis: "Duchenne",
        frameStatus: "Out-of-Frame",
        reason: "Mismatch reason"
    };

    const mockBecker: DiagnosisResult = {
        diagnosis: "Becker",
        frameStatus: "In-Frame",
        reason: "Match reason"
    };

    it("returns null when result is null", () => {
        const { container } = render(<DiagnosisPanel result={null} deletion={{ start: 1, end: 2 }} />);
        expect(container.firstChild).toBeNull();
    });

    it("returns null when deletion is null", () => {
        const { container } = render(<DiagnosisPanel result={mockDuchenne} deletion={null} />);
        expect(container.firstChild).toBeNull();
    });

    it("renders Duchenne diagnosis correctly", () => {
        render(<DiagnosisPanel result={mockDuchenne} deletion={{ start: 45, end: 50 }} />);
        
        expect(screen.getByText("DUCHENNE")).toBeInTheDocument();
        expect(screen.getByText("Out-of-Frame")).toBeInTheDocument();
        expect(screen.getByText("Mismatch reason")).toBeInTheDocument();
        
        const panel = screen.getByRole("alert");
        expect(panel.className).toContain("bg-slate-50");
    });

    it("renders Becker diagnosis correctly", () => {
        render(<DiagnosisPanel result={mockBecker} deletion={{ start: 45, end: 47 }} />);
        
        expect(screen.getByText("BECKER")).toBeInTheDocument();
        expect(screen.getByText("In-Frame")).toBeInTheDocument();
        expect(screen.getByText("Match reason")).toBeInTheDocument();

        const panel = screen.getByRole("alert");
        expect(panel.className).toContain("bg-slate-50");
    });
});
