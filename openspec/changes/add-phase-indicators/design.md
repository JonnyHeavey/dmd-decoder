# Design: Phase Indicators

## Visual Concept

Each exon's left and right edges display shapes that indicate the phase:

```
Phase 0 (Flat):     |████████|
Phase 1 (Point):    |████████>
Phase 2 (Notch):    |████████<

Matching Example (In-Frame):
  Exon 44 (end Phase 1)  →  Exon 48 (start Phase 1)
  |████████>                <████████|
            ↘              ↙
              (shapes fit!)

Mismatch Example (Out-of-Frame):
  Exon 44 (end Phase 1)  →  Exon 51 (start Phase 2)
  |████████>                |████████|
            ↘              ↙
              (gap/collision!)
```

## SVG Shape Implementation

### Phase 0 (Flat) - Vertical Line

```svg
<!-- Right edge, flat -->
<path d="M 48 0 L 48 64" />
```

### Phase 1 (Point Out) - Chevron

```svg
<!-- Right edge, pointing right -->
<path d="M 40 0 L 48 32 L 40 64" />
```

### Phase 2 (Notch In) - Inverse Chevron

```svg
<!-- Right edge, notched -->
<path d="M 48 0 L 40 32 L 48 64" />
```

## Color Scheme by Phase

To make phases distinguishable at a glance:

```css
--phase-0-color: #3b82f6; /* Blue - neutral */
--phase-1-color: #10b981; /* Green - point */
--phase-2-color: #8b5cf6; /* Purple - notch */
```

## Component Updates

### ExonProps Extension

```typescript
interface ExonProps {
  exon: ExonNode;
  x: number;
  isDeleted?: boolean;
  showPhases?: boolean; // NEW: toggle phase indicators
}
```

### New PhaseEdge Component

```typescript
interface PhaseEdgeProps {
  phase: Phase;
  side: "left" | "right";
  height: number;
}
```

## Accessibility Considerations

- Color alone is not sufficient - shapes provide redundant encoding
- Consider adding ARIA labels: "Exon 44, ends at Phase 1"
- Hover/focus state shows phase value as text
