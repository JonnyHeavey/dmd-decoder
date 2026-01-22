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

## Test Plan

### Unit Tests

1.  **PhaseEdge Component**:
    - **Case 1: Phase 0 (Flat)**: Verify `path` `d` attribute is a vertical line. Direction (left/right) should mirror coordinate system if necessary, or be identical (vertical line).
    - **Case 2: Phase 1 (Point)**:
      - Left Edge: Should cut _in_ (concave).
      - Right Edge: Should protrude _out_ (convex).
    - **Case 3: Phase 2 (Notch)**:
      - Left Edge: Should protrude _out_ (convex).
      - Right Edge: Should cut _in_ (concave).
    - **Dimensions**: Verify SVG utilizes the full `height` and `width`.

2.  **Exon Component Integration**:
    - **Props Mapping**: Verify `startPhase` and `endPhase` props correctly pass to child `PhaseEdge` components.
    - **Termini Handling**: Verify Exon 1 forces start shape to Flat (Phase 0). Verify Exon 79 forces end shape to Flat.

### Visual/Snapshot Tests

- **Shape Matching**: Capture snapshot of Exon 44 (Phase 1 End) next to Exon 45 (Phase 1 Start) to verify "puzzle piece" visual fit.
- **Shape Mismatch**: Capture snapshot of Exon 44 (Phase 1 End) next to Exon 51 (Phase 2 Start) to verify visual mismatch/gap.

### Browser Verification

- **Launch & Load**: Use the agent's `open_browser` tool to navigate to the running application (e.g., `http://localhost:3000`).
- **Visual Inspection (Screenshot)**:
  - Capture a screenshot of the exon grid.
  - Confirm Exon 44 (Phase 1 End) and Exon 45 (Phase 1 Start) visually interlock.
  - Confirm Exon 44 and Exon 51 (Phase 2 Start) would visually clash (gap/overlap) if placed adjacently.
- **DOM Inspection**:
  - Select specific Exon elements (e.g., Exon 1, Exon 79).
  - Verify SVG paths exist and correspond to the expected shapes (Flat for termini).
  - Verify `aria-label` attributes are present and correct on the DOM nodes.
