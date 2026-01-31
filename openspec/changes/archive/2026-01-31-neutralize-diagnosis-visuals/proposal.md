# Proposal: Neutralize Diagnosis Visuals

## Summary

Update the application to use neutral, consistent visual styling for all diagnosis outcomes. The current red/green color scheme for Duchenne/Becker diagnoses implies a value judgment (error vs. success, bad vs. good), which is insensitive to users receiving any diagnosis. Both diagnoses should be presented with equal visual weight, with only the factual information differentiating them.

## Problem Statement

The current implementation uses:

- **Red** (warning/error colors) for Duchenne diagnoses in both the DiagnosisPanel and BreakSiteIndicator
- **Green** (success/positive colors) for Becker diagnoses in both components

This color scheme creates several issues:

1. **Sensitivity Concerns**: Receiving a Duchenne diagnosis is already difficult for families. Having it displayed in "error red" adds an unnecessary emotional burden and frames the diagnosis as a failure
2. **Implied Value Judgment**: The red/green dichotomy (commonly used for error/success in software) subtly suggests one outcome is "wrong" and another is "right"—neither diagnosis is an error, they are medical facts
3. **Accessibility Considerations**: Red/green color blindness affects ~8% of males, making this distinction problematic for a significant portion of the target audience
4. **Clinical Inappropriateness**: Medical tools should present information neutrally, allowing healthcare professionals to contextualize the findings appropriately

## Proposed Solution

Replace the red/green color scheme with a **neutral, unified color palette** that:

1. Uses the same visual treatment (colors, borders, styling) for both diagnosis outcomes
2. Distinguishes diagnoses through **information content** rather than color semantics
3. Maintains visual clarity and accessibility
4. Presents both outcomes with professional, clinical neutrality

### Recommended Approach

- Use a **neutral palette** (slate, gray, or muted blue tones) for all diagnosis UI
- Apply consistent styling to both Duchenne and Becker results
- Rely on **text labels** and **icons** (if needed) to convey the diagnosis type
- Consider subtle visual differentiation (e.g., different icons, badges) without emotional color implications

## Scope

### In Scope

- `DiagnosisPanel` component: Remove red/green conditional styling
- `BreakSiteIndicator` component: Replace red/green with neutral indicators
- Spec updates to `diagnosis-display` removing color-based distinction requirements
- Visual design documentation for the new neutral approach

### Out of Scope

- Changes to diagnosis logic or calculations
- Changes to other visualization components (exons, phase indicators)
- Changes to the underlying DMD engine

## Success Criteria

1. Both Duchenne and Becker diagnosis panels use identical visual styling (same colors, borders, backgrounds)
2. Break site indicators use consistent, neutral visual treatment regardless of match/mismatch status
3. Users can still clearly distinguish between diagnosis types via text/labels
4. The application maintains accessibility standards (WCAG AA contrast ratios)
5. Existing tests are updated to reflect the new visual approach
6. The presentation feels clinical, professional, and emotionally neutral

## Impact

- **User Experience**: More sensitive, less emotionally charged presentation for families
- **Accessibility**: Better for colorblind users
- **Medical Appropriateness**: Aligns with clinical best practices for presenting diagnostic information
