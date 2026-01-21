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

## SVG Shape Implementation

We use a "Directional Flow" logic to ensure intuitive puzzle-piece fitting.

- **Phase 1**: Always points **Right (`>`)**
- **Phase 2**: Always points **Left (`<`)**

### Phase 0 (Flat) - Vertical Line

```svg
<!-- Right edge, flat -->
<path d="M 48 0 L 48 64" />
```

### Phase 1 (Right-Pointing)

- **On Right Edge (End):** Protrudes OUT (`>`)
- **On Left Edge (Start):** Cuts IN (`>`)

```svg
<!-- Chevron pointing Right -->
<path d="M 40 0 L 48 32 L 40 64" />
```

### Phase 2 (Left-Pointing)

- **On Right Edge (End):** Cuts IN (`<`)
- **On Left Edge (Start):** Protrudes OUT (`<`)

```svg
<!-- Chevron pointing Left -->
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

## Technical Implementation Notes (React Best Practices)

1.  **Performance**: Since we are rendering ~79 complex SVG components, wrap the `Exon` component in `React.memo` to prevent unnecessary re-renders during interactions (like hover states).
2.  **SVG Scalability**: The `PhaseEdge` component should use a local coordinate system (e.g., `viewBox="0 0 10 100"`) rather than hardcoded pixel values dependent on external layouts. This allows the `height` prop to control the actual rendered size via CSS/SVG scaling.

## Domain Accuracy Notes

1.  **Gene Termini**:
    - **Exon 1 Start**: Should be visualized as a clean edge (Phase 0/Flat) or a "Start" cap.
    - **Exon 79 End**: Should be visualized as a clean edge (Phase 0/Flat) or "End" cap, as there is no downstream splicing.
2.  **Visual Metaphor**: The physical "fit" of the shapes accurately represents the preservation of the triplet reading frame. A visual "gap" or "collision" correctly implies a frameshift mutation, which is the underlying cause of Duchenne muscular dystrophy.
