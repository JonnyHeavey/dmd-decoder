# Proposal: Add Static Exon Display

## Summary

Implement the foundational visualization layer that renders all 79 DMD gene exons as a static display. This establishes the core rendering architecture (SvgRenderer pattern) and visual design system without any interactivity.

## Motivation

The DMD Engine (logic layer) is complete, but there is no UI for users to see the gene structure. This proposal creates the visual foundation that all subsequent visualization features will build upon.

## Scope

**In Scope:**

- Create `SvgRenderer` component following the Renderer Pattern from `project.md`
- Display all 79 exons as rectangles in a horizontal scrollable row
- Show exon numbers (1-79) on each exon
- Establish visual design tokens (colors, spacing, sizing)
- Basic responsive layout

**Out of Scope:**

- Phase indicators (Phase 2)
- Deletion input/marking (Phase 3)
- Diagnosis display (Phase 4)
- Animations (Phase 5)
- Child-friendly mode

## Dependencies

- Requires: `dmd-engine` spec (completed)
- Blocks: `add-phase-indicators`, `add-deletion-input`

## Risks

- **Low**: Straightforward rendering, no complex logic
- Visual design choices may need iteration based on user feedback

## Success Criteria

- All 79 exons render correctly with visible exon numbers
- Layout is horizontally scrollable on smaller viewports
- Component architecture follows the Renderer Pattern
