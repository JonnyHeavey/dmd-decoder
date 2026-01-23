# Proposal: Add Animation Polish

## Summary

Add Framer Motion animations to the exon visualization for a polished, tactile user experience. This includes layout animations when exons "disappear" during deletion, spring physics for smooth transitions, and auto-scroll to the deletion site.

## Motivation

The functional MVP (Phases 1-4) works but feels static. Animations help users understand the deletion process by showing exons "collapsing" together, making the phase matching/mismatching more intuitive. This is specified as a critical dependency in `project.md`.

## Scope

**In Scope:**

- Framer Motion layout animations when exons are removed
- Spring physics for natural, "magnetic" feel
- Auto-scroll to center the deletion site in viewport
- Smooth transitions for diagnosis panel appearance
- Loading/initial render animations

**Out of Scope:**

- Drag-to-select interactions (future Story Mode)
- Complex gesture handling (@use-gesture)
- 3D effects or WebGL
- Sound effects

## Dependencies

- Requires: `add-static-exon-display` (completed)
- Requires: `add-deletion-input` (completed)
- Requires: `add-diagnosis-display` (completed)
- Recommended: `add-phase-indicators` (enhances visual effect)

## Risks

- **Medium**: Performance with 79 animated elements
- Motion preferences: Must respect `prefers-reduced-motion`
- Framer Motion bundle size impact

## Success Criteria

- Deletion triggers smooth collapse animation
- Remaining exons slide together naturally
- Break site is automatically scrolled into view
- Animations respect reduced motion preferences
- No jank or performance issues
