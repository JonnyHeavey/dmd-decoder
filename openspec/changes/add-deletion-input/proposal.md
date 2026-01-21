# Proposal: Add Deletion Input

## Summary

Add user controls for specifying a deletion range (start and end exon) and visually mark deleted exons in the visualization. This enables users to model their specific genetic deletion.

## Motivation

Without input controls, users cannot interact with the visualization. This phase bridges the static display with the core use case: "What happens if exons X-Y are deleted?"

## Scope

**In Scope:**

- Add number input fields for start and end exon (1-79)
- Validate input ranges (start ≤ end, within bounds)
- Visually mark deleted exons (dimmed, faded, or strikethrough)
- Clear/reset deletion button
- Error feedback for invalid inputs

**Out of Scope:**

- Click-to-select exons (future enhancement)
- Drag-to-select range (future enhancement)
- Diagnosis calculation display (Phase 4)
- Animations (Phase 5)

## Dependencies

- Requires: `add-static-exon-display` (completed)
- Recommended: `add-phase-indicators` (helpful but not blocking)
- Blocks: `add-diagnosis-display`

## Risks

- **Low**: Standard form input handling
- Input validation already exists in `lib/dmd/core.ts`

## Success Criteria

- User can enter start and end exon numbers
- Invalid inputs show clear error messages
- Deleted exons are visually distinct from present exons
- Clearing deletion restores all exons to normal state
