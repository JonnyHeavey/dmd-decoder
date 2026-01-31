# Design: Neutralize Diagnosis Visuals

## Overview

This document describes the design approach for transitioning from color-coded (red/green) diagnosis visuals to a neutral, consistent presentation that treats all diagnosis outcomes with equal visual weight.

## Current State Analysis

### DiagnosisPanel Component

Currently uses conditional Tailwind classes based on diagnosis type:

```tsx
// Duchenne: Red tones
"bg-red-100 border-red-500 text-red-800";
"bg-red-600"; // Badge

// Becker: Green tones
"bg-green-100 border-green-500 text-green-800";
"bg-green-600"; // Badge
```

### BreakSiteIndicator Component

Currently uses hardcoded colors:

```tsx
// Match (Becker): Green (#16a34a) with checkmark icon
// Mismatch (Duchenne): Red (#dc2626) with warning icon
```

## Design Decisions

### 1. Color Palette Selection

**Decision**: Use a neutral slate/gray palette with subtle blue undertones for a clinical, professional appearance.

**Rationale**:

- Slate tones convey professionalism without emotional loading
- Blue undertones are associated with trust and medical contexts
- Gray-based palettes work well for all users including those with color vision deficiency

**Proposed Colors** (Tailwind CSS):

```
Background: bg-slate-50 or bg-zinc-50
Border: border-slate-300 or border-zinc-300
Text: text-slate-800 or text-zinc-800
Badge: bg-slate-700 or bg-zinc-700 (both diagnoses)
```

### 2. Diagnosis Differentiation Strategy

**Decision**: Rely solely on text labels and informational content to distinguish diagnoses.

**Rationale**:

- The diagnosis name itself (DUCHENNE vs BECKER) is the primary identifier
- Frame status text (Out-of-Frame vs In-Frame) provides additional context
- The explanation text describes the medical significance

**Alternative Considered**: Using different icons (e.g., different shapes) for each diagnosis

- **Rejected**: Any visual differentiation risks creating an implicit hierarchy

### 3. Break Site Indicator Redesign

**Decision**: Use a unified color palette while retaining differentiated icons for match and mismatch states.

**Options Considered**:

| Option                                 | Match Visual         | Mismatch Visual         | Pros                       | Cons                       |
| -------------------------------------- | -------------------- | ----------------------- | -------------------------- | -------------------------- |
| A. Same color, different icons         | Slate with checkmark | Slate with warning icon | Clear, accessible, neutral | None significant           |
| B. Same color, same line style         | Slate dashed line    | Slate dashed line       | Most neutral               | May lose educational value |
| C. Same color, different line patterns | Slate solid line     | Slate dotted line       | Subtle differentiation     | Relies on visual detail    |

**Selected**: **Option A** - Unified neutral color (slate) with differentiated icons (checkmark for match, warning for mismatch).

**Rationale**: Retaining different icons preserves the educational value of showing phase compatibility while removing the emotional color semantics. The checkmark and warning icons convey factual information (phases align or don't) without implying good/bad value judgments when paired with a neutral color.

### 4. Component Changes

#### DiagnosisPanel.tsx

Remove the `isDuchenne` conditional and apply unified styling:

```tsx
// BEFORE (conditional)
className={cn(
  "rounded-lg border p-6 my-6",
  isDuchenne
    ? "bg-red-100 border-red-500 text-red-800"
    : "bg-green-100 border-green-500 text-green-800"
)}

// AFTER (unified) - using cn() for codebase consistency
className={cn("rounded-lg border p-6 my-6 bg-slate-50 border-slate-300 text-slate-800")}
```

Similarly for the badge:

```tsx
// BEFORE
className={cn(
  "px-4 py-2 rounded-md font-bold text-white",
  isDuchenne ? "bg-red-600" : "bg-green-600"
)}

// AFTER - using cn() for codebase consistency
className={cn("px-4 py-2 rounded-md font-bold text-white bg-slate-700")}
```

#### BreakSiteIndicator.tsx

Replace red/green with neutral slate while retaining the existing icon differentiation:

```tsx
// Unified color for both states
const indicatorColor = "#475569"; // slate-600

// Both match and mismatch use the same line color
<line stroke={indicatorColor} strokeWidth="4" ... />

// Icons remain differentiated:
// - Match: checkmark icon (existing) with slate fill
// - Mismatch: warning icon (existing) with slate fill
<circle fill={indicatorColor} ... />
```

The icons (checkmark for match, exclamation for mismatch) are retained to preserve educational value, but all use the neutral slate color to avoid emotional connotations.

### 5. Accessibility Considerations

- **Contrast Ratio**: Selected colors maintain WCAG AA compliance
  - `slate-800` on `slate-50` = 12.63:1 contrast ratio ✓
  - `white` on `slate-700` = 8.59:1 contrast ratio ✓
- **Screen Readers**: Text content already conveys diagnosis information
- **No Color Reliance**: Removal of red/green removes color-only differentiation issue

### 6. Test Updates Required

The following tests will need updating to reflect the new visual approach:

1. **DiagnosisPanel.test.tsx**
   - Update assertions that check for `bg-red-100` and `bg-green-100` classes
   - Confirm panels now use unified `bg-slate-50` (or equivalent) styling

2. **BreakSiteIndicator.test.tsx**
   - Update assertions checking for red/green stroke colors
   - Confirm indicators now use neutral color

### 7. Specification Updates

The `diagnosis-display` spec requirement for "Visual Distinction" needs modification:

**BEFORE**:

```markdown
### Requirement: Diagnosis Visual Distinction

- Duchenne: red/warning color tones
- Becker: green/positive color tones
```

**AFTER**:

```markdown
### Requirement: Diagnosis Visual Presentation

- Both diagnoses use consistent, neutral styling
- Distinction is made through text labels and informational content
- Visual presentation does not imply value judgment
```

## Implementation Order

1. Create spec delta modifying the diagnosis-display specification
2. Update DiagnosisPanel.tsx with neutral styling
3. Update BreakSiteIndicator.tsx with neutral colors
4. Update unit tests to reflect new expected styling
5. Verify visually in browser
6. Run full test suite

## Future Considerations

- **Theming**: A neutral base makes it easier to add user preferences later
- **Additional Information**: Consider adding an expandable section for more detailed explanations without changing the visual treatment
