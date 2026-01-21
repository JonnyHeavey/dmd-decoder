# Proposal: Add Phase Indicators

## Summary

Enhance the exon visualization by adding phase indicators to each exon, showing how they connect (or don't) based on the reading frame. This visualizes the core "puzzle piece" concept of the DMD gene.

## Motivation

The static exon display (Phase 1) shows the gene structure, but doesn't convey the critical concept of _phasing_ - why some deletions cause Duchenne and others cause Becker. Phase indicators make this logic visible.

## Scope

**In Scope:**

- Add phase shape indicators to exon endings
- Phase 0: Flat edge (`|`)
- Phase 1: Pointed/chevron out (`>`)
- Phase 2: Notched/chevron in (`<`)
- Color-code exons by their end phase
- Display phase values on hover or as labels

**Out of Scope:**

- Deletion input/marking (Phase 3)
- Diagnosis display (Phase 4)
- Animations (Phase 5)
- Interactive selection

## Dependencies

- Requires: `add-static-exon-display` (completed)
- Blocks: `add-deletion-input` (benefits from phase visibility)

## Risks

- **Low-Medium**: SVG path complexity for chevron shapes
- Visual clarity with 79 small shapes - may need zoom or detail view

## Success Criteria

- Each exon displays start and end phase indicators
- Phases are visually distinct (shape and/or color)
- The "matching" concept is apparent when viewing adjacent exons
