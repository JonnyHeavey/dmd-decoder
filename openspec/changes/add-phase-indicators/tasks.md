# Tasks: Add Phase Indicators

## Task List

### 1. Create PhaseEdge component

- [ ] Create `PhaseEdge.tsx` component
- [ ] Implement SVG path for Phase 0 (flat)
- [ ] Implement SVG path for Phase 1 (Right-Pointing `>`)
- [ ] Implement SVG path for Phase 2 (Left-Pointing `<`)
- [ ] Support `side` prop ('left' | 'right') for correct positioning
- **Validation**: Component renders correct shape for each phase

### 2. Update Exon component

- [ ] Import PhaseEdge component
- [ ] Render left edge with `exon.startPhase`
- [ ] Render right edge with `exon.endPhase`
- [ ] Apply phase-based fill color
- [ ] Handle gene termini: Force Flat/Phase 0 for Exon 1 Start and Exon 79 End
- [ ] Wrap component in `React.memo` for performance
- **Validation**: Each exon shows correct phase shapes; First and Last exons look clean

### 3. Add phase color tokens

- [ ] Define CSS variables for phase colors
- [ ] Apply colors to exon fills based on end phase
- **Validation**: Colors are visually distinct

### 4. Add phase labels/tooltips

- [ ] Add title/tooltip showing phase values
- [ ] Format: "Exon N: Phase X → Phase Y"
- **Validation**: Hover shows phase information

### 5. Update SvgRenderer layout

- [ ] Adjust spacing to accommodate chevron shapes
- [ ] Ensure shapes don't overlap between exons
- **Validation**: No visual collisions

### 6. Visual verification

- [ ] Use `open_browser` to load the application.
- [ ] Capture screenshots to verify phase shapes render correctly (Start/End phases).
- [ ] Inspect the DOM to verify `aria-label` presence and correctness.
- [ ] Verify phases match expected values (spot check Exon 44 = Phase 1 end).
- [ ] Verify adjacent exon shapes show matching/mismatching clearly.
- [ ] Check for console errors during rendering.
- **Validation**: Agent successfully inspects page via browser without issues.

### 7. Automated Testing

- [ ] Implement unit tests for `PhaseEdge` component (Phase 0, 1, 2, directions)
- [ ] Implement unit tests for `Exon` component (props, termini)
- [ ] Implement accessibility tests (check ARIA labels)
- **Validation**: All tests pass

## Dependencies

- Task 1 is independent
- Tasks 2-3 depend on Task 1
- Tasks 4-5 can be done in parallel after Task 2
- Task 7 depends on Task 2
