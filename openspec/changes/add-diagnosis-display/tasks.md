# Tasks: Add Diagnosis Display

## Task List

### 1. Create DiagnosisPanel component

- [ ] Create `DiagnosisPanel.tsx` with layout
- [ ] Display diagnosis name (Duchenne/Becker)
- [ ] Display frame status (In-Frame/Out-of-Frame)
- [ ] Display explanation/reason text
- **Validation**: Component renders all fields correctly

### 2. Style DiagnosisPanel

- [ ] Use `clsx` or `cn` helper for conditional classes
- [ ] Add Tailwind color scheme for Duchenne (red tones)
- [ ] Add Tailwind color scheme for Becker (green tones)
- [ ] Style diagnosis badge/label
- [ ] Ensure responsive layout
- **Validation**: Visual distinction between outcomes is clear

### 3. Integrate with VisualizerContainer

- [ ] Pass `result` from useDmdLogic to DiagnosisPanel
- [ ] Pass `deletion` for context
- [ ] Position panel above or beside visualization
- **Validation**: Diagnosis updates when deletion changes

### 4. Create BreakSiteIndicator component

- [ ] Create `BreakSiteIndicator.tsx` for SVG
- [ ] Show match indicator (green) when in-frame
- [ ] Show mismatch indicator (red) when out-of-frame
- [ ] Position at the junction between upstream and downstream exons
- **Validation**: Indicator appears at correct position

### 5. Update SvgRenderer for break site

- [ ] Calculate upstream (start - 1) and downstream (end + 1) exon positions
- [ ] Note: Deleted exons are styled (greyed) but present. Indicator must span this range.
- [ ] Render BreakSiteIndicator overlaying the deleted region
- [ ] Ensure indicator is visible (z-index, sizing)
- **Validation**: Break site is visually prominent

### 6. Add accessibility features

- [ ] Add `role="alert"` or `aria-live="polite"` to container
- [ ] Ensure color is not the only indicator
- [ ] Add focus management for screen readers
- **Validation**: Passes basic accessibility check

### 7. Verify against medical truth test cases

- [ ] Test Del 45-50 → Duchenne
- [ ] Test Del 45-47 → Becker
- [ ] Test Del 51 → Duchenne
- [ ] Test Del 45-51 → Becker
- [ ] Test boundary cases (Del 1-5, Del 75-79)
- **Validation**: All test cases display correct diagnosis

### 8. Automated Testing

- [ ] Implement unit tests for `DiagnosisPanel` (rendering, props)
- [ ] Implement unit tests for `BreakSiteIndicator` (match/mismatch state)
- [ ] Implement browser verification for Diagnosis appearance/disappearance
- **Validation**: All tests pass

## Dependencies

- Task 1-2 are independent
- Task 3 depends on Task 1
- Task 4-5 can be done in parallel with Tasks 1-3
- Task 6-7 depend on all above
- Task 8 depends on Task 7
