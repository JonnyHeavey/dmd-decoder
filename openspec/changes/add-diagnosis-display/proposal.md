# Proposal: Add Diagnosis Display

## Summary

Display the diagnosis result (Duchenne or Becker) after a deletion is applied, including the frame status, severity, and explanation of why the phases match or mismatch. This is the core value proposition of the application.

## Motivation

With deletion input (Phase 3) complete, users can specify deletions but don't see the result. This phase connects the visual deletion to the **diagnosis output** from the DMD Engine, making the app functionally complete for its primary use case.

## Scope

**In Scope:**

- Display diagnosis result panel (Duchenne/Becker)
- Show frame status (In-Frame / Out-of-Frame)
- Show severity indicator (Severe / Milder)
- Display explanation/reason for the result
- Highlight the "break site" (the junction between last present exon before deletion and first present exon after)
- Style diagnosis appropriately (color-coded by outcome)

**Out of Scope:**

- Educational content/explanations (future)
- Animations (Phase 5)
- PDF export or sharing
- Child-friendly mode

## Dependencies

- Requires: `add-deletion-input` (completed)
- Requires: `add-static-exon-display` (completed)
- Recommended: `add-phase-indicators` (enhances understanding)
- Blocks: None (this is the MVP completion)

## Risks

- **Low**: Logic already implemented in `lib/dmd/core.ts`
- UI/UX challenge: Conveying medical information accessibly without causing alarm

## Success Criteria

- Diagnosis displays correctly for all test cases:
  - Del 45-50 → Duchenne
  - Del 45-47 → Becker
  - Del 51 → Duchenne
  - Del 45-51 → Becker
- Explanation text is clear and accurate
- The break site is visually highlighted
