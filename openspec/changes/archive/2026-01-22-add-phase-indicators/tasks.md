# Tasks: Add Phase Indicators

## Task List

### 1. Create PhaseEdge component

- [x] Create `PhaseEdge.tsx` component
- [x] Implement SVG path for Phase 0 (flat)
- [x] Implement SVG path for Phase 1 (Right-Pointing `>`)
- [x] Implement SVG path for Phase 2 (Left-Pointing `<`)
- [x] Support `side` prop ('left' | 'right') for correct positioning
- **Validation**: Component renders correct shape for each phase ✅

### 2. Update Exon component

- [x] Import PhaseEdge component
- [x] Render left edge with `exon.startPhase`
- [x] Render right edge with `exon.endPhase`
- [x] Apply phase-based fill color
- [x] Handle gene termini: Force Flat/Phase 0 for Exon 1 Start and Exon 79 End
- [x] Wrap component in `React.memo` for performance
- **Validation**: Each exon shows correct phase shapes; First and Last exons look clean ✅

### 3. Add phase color tokens

- [x] Define CSS variables for phase colors
- [x] Apply colors to exon fills based on end phase
- **Validation**: Colors are visually distinct ✅

### 4. Add phase labels/tooltips

- [x] Add title/tooltip showing phase values
- [x] Format: "Exon N: Phase X → Phase Y"
- **Validation**: Hover shows phase information ✅

### 5. Update SvgRenderer layout

- [x] Adjust spacing to accommodate chevron shapes
- [x] Ensure shapes don't overlap between exons
- **Validation**: No visual collisions ✅

### 6. Visual verification

- [x] Use `open_browser` to load the application.
- [x] Capture screenshots to verify phase shapes render correctly (Start/End phases).
- [x] Inspect the DOM to verify `aria-label` presence and correctness.
- [x] Verify phases match expected values (spot check Exon 44 = Phase 1 end).
- [x] Verify adjacent exon shapes show matching/mismatching clearly.
- [x] Check for console errors during rendering.
- **Validation**: Agent successfully inspects page via browser without issues. ✅

### 7. Automated Testing

- [x] Implement unit tests for `PhaseEdge` component (Phase 0, 1, 2, directions)
- [x] Implement unit tests for `Exon` component (props, termini)
- [x] Implement accessibility tests (check ARIA labels)
- **Validation**: All tests pass ✅

## Dependencies

- Task 1 is independent
- Tasks 2-3 depend on Task 1
- Tasks 4-5 can be done in parallel after Task 2
- Task 7 depends on Task 2
