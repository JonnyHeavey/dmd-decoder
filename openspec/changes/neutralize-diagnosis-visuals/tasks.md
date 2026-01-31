# Tasks: Neutralize Diagnosis Visuals

## Overview

Ordered list of tasks to implement neutral diagnosis visuals, removing the red/green color scheme that implies good/bad value judgments.

---

## Phase 1: Specification Updates

### 1.1 Update diagnosis-display spec

- [ ] Modify the "Diagnosis Visual Distinction" requirement to use neutral language
- [ ] Remove references to "red/warning" and "green/positive" color tones
- [ ] Add requirement for visual neutrality and consistent presentation
- [ ] Ensure scenarios reflect text-based (not color-based) differentiation

**Validation**: `openspec validate neutralize-diagnosis-visuals --strict --no-interactive` passes

---

## Phase 2: DiagnosisPanel Updates

### 2.1 Update DiagnosisPanel styling

- [ ] Remove `isDuchenne` conditional color logic
- [ ] Apply unified neutral styling using slate/gray tones:
  - Background: `bg-slate-50`
  - Border: `border-slate-300`
  - Text: `text-slate-800`
- [ ] Update diagnosis badge to use neutral color (`bg-slate-700`)
- [ ] Ensure consistent styling for both Duchenne and Becker outcomes

**Validation**: Manual visual inspection in browser

### 2.2 Update DiagnosisPanel tests

- [ ] Update `DiagnosisPanel.test.tsx` to remove assertions for `bg-red-100` and `bg-green-100`
- [ ] Add assertion that panel uses consistent neutral styling regardless of diagnosis type
- [ ] Verify both Duchenne and Becker tests pass with unified styling expectations

**Validation**: `npm test -- DiagnosisPanel.test.tsx` passes

---

## Phase 3: BreakSiteIndicator Updates

### 3.1 Update BreakSiteIndicator styling

- [ ] Replace red color (`#dc2626`) with neutral slate (`#475569` or equivalent)
- [ ] Replace green color (`#16a34a`) with same neutral slate color
- [ ] Consider simplifying or unifying the icons (both match and mismatch)
- [ ] Ensure visual connector is visible and clear without relying on color semantics

**Validation**: Manual visual inspection in browser

### 3.2 Update BreakSiteIndicator tests

- [ ] Update `BreakSiteIndicator.test.tsx` to reflect new neutral colors
- [ ] Remove assertions checking for red/green stroke colors
- [ ] Add assertions for unified neutral color

**Validation**: `npm test -- BreakSiteIndicator.test.tsx` passes

---

## Phase 4: Integration Verification

### 4.1 Full test suite

- [ ] Run complete test suite to ensure no regressions
- [ ] Verify all existing functionality works with new styling

**Validation**: `npm test` passes

### 4.2 Visual verification

- [ ] Test with deletion 45-50 (Duchenne) - verify neutral styling
- [ ] Test with deletion 45-47 (Becker) - verify same neutral styling as Duchenne
- [ ] Confirm diagnoses are still clearly distinguishable via text labels
- [ ] Verify break site indicator appears correctly for both match and mismatch states

**Validation**: Manual browser testing with screenshot comparison

### 4.3 Accessibility check

- [ ] Verify contrast ratios meet WCAG AA standards
- [ ] Test with screen reader to confirm diagnosis information is conveyed
- [ ] Consider testing with color blindness simulation for completeness

**Validation**: Manual accessibility testing

---

## Dependencies

- **None**: This change is independent and can be implemented at any point in the roadmap
- **Parallel Safe**: Can be developed alongside other changes without conflict

## Estimated Effort

- **Spec Updates**: 15 minutes
- **DiagnosisPanel**: 30 minutes
- **BreakSiteIndicator**: 30 minutes
- **Testing**: 30 minutes
- **Total**: ~2 hours
