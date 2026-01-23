# Design: Animation Polish

## Animation Philosophy

From `project.md`:

> Use Spring Physics (e.g., `type: "spring", stiffness: 300, damping: 30`) for a "tactile, magnetic" feel

The goal is to make the visualization feel **physical** - like puzzle pieces sliding together.

## Key Animations

### 1. Exon Collapse (Layout Animation)

When exons are deleted, remaining exons should slide together to close the gap.

```tsx
import { motion } from 'framer-motion';

// Wrap each Exon in motion.g with layout prop
<motion.g
  key={exon.id}
  layout
  transition={{
    type: "spring",
    stiffness: 300,
    damping: 30
  }}
>
  <Exon ... />
</motion.g>
```

### 2. Deleted Exon Fade

Deleted exons fade out before the collapse:

```tsx
<motion.g
  animate={{
    opacity: isDeleted ? 0 : 1,
    scale: isDeleted ? 0.8 : 1
  }}
  transition={{
    duration: 0.2,
    ease: "easeOut"
  }}
>
```

### 3. Diagnosis Panel Entrance

Panel slides in from top when diagnosis appears:

```tsx
<motion.div
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
  transition={{
    type: "spring",
    stiffness: 400,
    damping: 25
  }}
>
  <DiagnosisPanel ... />
</motion.div>
```

### 4. Break Site Pulse

The break site indicator pulses to draw attention:

```tsx
<motion.g
  animate={{
    scale: [1, 1.1, 1],
  }}
  transition={{
    duration: 0.5,
    repeat: 2,
    ease: "easeInOut"
  }}
>
  <BreakSiteIndicator ... />
</motion.g>
```

## Auto-Scroll to Deletion Site

When a deletion is applied, scroll the visualization to center the break site:

```tsx
// In VisualizerContainer
const breakSiteRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  if (deletion && breakSiteRef.current) {
    // Scroll immediately to ensure visibility of subsequent animations
    breakSiteRef.current.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }
    });
  }
}, [deletion?.start, deletion?.end]); // Use primitives to avoid excessive re-runs

// Note: To achieve the timing sequence where scrolling happens BEFORE
// exon collapse, we may need to introduce a state delay for
// the visual deletion updates, or scroll to the target exon
// immediately upon user interaction before committing the deletion state.
```

## Reduced Motion Support

Respect user preferences:

```tsx
import { useReducedMotion } from "framer-motion";

const shouldReduceMotion = useReducedMotion();

const transition = shouldReduceMotion
  ? { duration: 0 }
  : { type: "spring", stiffness: 300, damping: 30 };
```

## Performance Considerations

### Potential Issues

- 79 elements with layout animations could be expensive
- SVG reflows on layout changes

### Mitigations

### Mitigations

1. **Bundle Size**: Use Framer Motion's `LazyMotion` and `m` components to reduce initial bundle size. Load only `domMax` features.
2. **SVG Performance**: Since wrapping `<g>` in `div` is impossible, apply `style={{ willChange: "transform" }}` to the `motion.g` elements to encourage GPU layer promotion.
3. **Effect Dependencies**: Ensure `useEffect` hooks rely on primitive values (e.g., `deletion.start`, `deletion.end`) rather than the object identity to prevent unnecessary re-runs.
4. Use `layoutId` only on elements that need to animate.
5. Batch state updates to prevent multiple re-renders.
6. Profile with React DevTools and Chrome Performance tab.

## Component Updates

```
app/components/
  visualizer/
    SvgRenderer.tsx      # Wrap in LayoutGroup
    Exon.tsx             # motion.g wrapper
    BreakSiteIndicator.tsx # Pulse animation
  diagnosis/
    DiagnosisPanel.tsx   # AnimatePresence wrapper
```

## Animation Timing Sequence

```
User clicks "Apply" deletion
         │
         ▼
┌─────────────────────────┐
│ 1. Auto-scroll to       │ (0ms - 500ms)
│    break site           │
└─────────────────────────┘
         │
         ▼
┌─────────────────────────┐
│ 2. Deleted exons fade   │ (500ms - 700ms)
│    out and shrink       │
└─────────────────────────┘
         │
         ▼
┌─────────────────────────┐
│ 3. Remaining exons      │ (700ms - 1000ms)
│    slide together       │
└─────────────────────────┘
         │
         ▼
┌─────────────────────────┐
│ 4. Break site appears   │ (1000ms - 1100ms)
│    with pulse           │
└─────────────────────────┘
         │
         ▼
┌─────────────────────────┐
│ 5. Diagnosis panel      │ (1100ms - 1300ms)
│    slides in            │
└─────────────────────────┘

## Test Plan

### Unit Tests

1.  **Exon Animation**:
    *   **Wrapper**: Verify `Exon` component is wrapped in `motion.g`.
    *   **Props**: Verify `layout` prop is present. Verify `transition` props match design (stiffness: 300, damping: 30).
    *   **Logic**: Verify `isDeleted` prop triggers expected variant changes (opacity: 0, scale: 0.8).

2.  **Diagnosis Panel Animation**:
    *   **AnimatePresence**: Verify `AnimatePresence` wraps the conditional rendering of the panel.
    *   **Exit**: Verify exit animation properties are defined (opacity: 0, y: -20).

3.  **Hooks**:
    *   **useReducedMotion**: Verify animation config returns reduced settings when hook returns true.

### Browser Verification

*   **Launch & Load**: Use `open_browser` to navigate to `http://localhost:3000`.
*   **Performance Check**:
    *   **Action**: Apply a deletion (e.g., 45-50).
    *   **Observation**:
        *   Confirm animation is smooth (60fps target).
        *   Confirm deleted exons fade *before* the gap closes (check sequence).
        *   Confirm the viewport smooth-scrolls to the break site.
*   **Reduced Motion Check**:
    *   **Action**: Emulate `prefers-reduced-motion: reduce` in browser devtools.
    *   **Action**: Apply deletion.
    *   **Observation**: Confirm animations are instant or simple fades, with no spring physics or sliding.
*   **Visual Polish**:
    *   **Pulse**: Verify the break site indicator pulses briefly (2-3 times) upon appearance.
```
