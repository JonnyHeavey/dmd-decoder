# Tasks: Add Diagnosis Display

## Task List

### 1. Create DiagnosisPanel component

- [x] Create `DiagnosisPanel.tsx` with layout
- [x] Display diagnosis name (Duchenne/Becker)
- [x] Display frame status (In-Frame/Out-of-Frame)
- [x] Display explanation/reason text
- **Validation**: Component renders all fields correctly

### 2. Style DiagnosisPanel

- [x] Use `clsx` or `cn` helper for conditional classes
- [x] Add Tailwind color scheme for Duchenne (red tones)
- [x] Add Tailwind color scheme for Becker (green tones)
- [x] Style diagnosis badge/label
- [x] Ensure responsive layout
- **Validation**: Visual distinction between outcomes is clear

### 3. Integrate with VisualizerContainer

- [x] Pass `result` from useDmdLogic to DiagnosisPanel
- [x] Pass `deletion` for context
- [x] Position panel above or beside visualization
- **Validation**: Diagnosis updates when deletion changes

### 4. Create BreakSiteIndicator component

- [x] Create `BreakSiteIndicator.tsx` for SVG
- [x] Show match indicator (green) when in-frame
- [x] Show mismatch indicator (red) when out-of-frame
- [x] Position at the junction between upstream and downstream exons
- **Validation**: Indicator appears at correct position

### 5. Update SvgRenderer for break site

- [x] Calculate upstream (start - 1) and downstream (end + 1) exon positions
- [x] Note: Deleted exons are styled (greyed) but present. Indicator must span this range.
- [x] Render BreakSiteIndicator overlaying the deleted region
- [x] Ensure indicator is visible (z-index, sizing)
- **Validation**: Break site is visually prominent

### 6. Add accessibility features

- [x] Add `role="alert"` or `aria-live="polite"` to container
- [x] Ensure color is not the only indicator
- [x] Add focus management for screen readers
- **Validation**: Passes basic accessibility check

### 7. Verify against medical truth test cases

- [x] Test Del 45-50 → Duchenne
- [x] Test Del 45-47 → Becker
- [x] Test Del 51 → Duchenne
- [x] Test Del 45-51 → Becker
- [x] Test boundary cases (Del 1-5, Del 75-79)
- **Validation**: All test cases display correct diagnosis

### 8. Automated Testing

- [x] Implement unit tests for `DiagnosisPanel` (rendering, props)
- [x] Implement unit tests for `BreakSiteIndicator` (match/mismatch state)
- [x] Implement browser verification for Diagnosis appearance/disappearance
- **Validation**: All tests pass

## Dependencies

- Task 1-2 are independent
- Task 3 depends on Task 1
- Task 4-5 can be done in parallel with Tasks 1-3
- Task 6-7 depend on all above
- Task 8 depends on Task 7
