# Design: Enhanced Animation Pacing

## Context

The DMD Decoder visualization is an educational medical tool. When a user specifies a deletion range, the visualization should clearly demonstrate:

1. Which exons are affected
2. How the deletion removes those exons
3. How the remaining exons reconnect
4. Whether the reading frame is preserved (Becker) or disrupted (Duchenne)

Currently, all animations complete in ~1.5 seconds, making it impossible for users to follow the process.

## Goals

- **Primary**: Total deletion animation sequence takes 5-10 seconds
- **Primary**: Each animation stage is clearly perceptible and separated
- **Primary**: User can follow the educational narrative of the deletion
- **Secondary**: Animation durations are configurable from a central location
- **Secondary**: Maintain 60fps performance with slower animations

## Non-Goals

- Adding new animation types or effects
- Changing the visual appearance of exons or indicators
- Adding user controls to adjust animation speed
- Adding a "skip animation" button (educational tool should encourage watching)

## Decisions

### Decision 1: Centralized Animation Configuration

Create an `animation-config.ts` file with all timing constants. This allows:

- Easy adjustment of timing values
- Single source of truth for animation durations
- Clear documentation of the animation sequence

**Rationale**: Scattering magic numbers across components makes timing adjustments error-prone and difficult to coordinate.

### Decision 2: Animation Sequence Timing

Implement the following sequence with approximate durations:

| Stage                                          | Duration | Cumulative |
| ---------------------------------------------- | -------- | ---------- |
| 1. Auto-scroll to deletion area                | 0.8-1s   | 1s         |
| 2. Highlight deleted exons (optional flash)    | 0.3s     | 1.3s       |
| 3. Fade out deleted exons                      | 1.5-2s   | 3.3s       |
| 4. Layout collapse (remaining exons close gap) | 2-3s     | 6.3s       |
| 5. Break site indicator fade-in                | 0.5s     | 6.8s       |
| 6. Break site pulse animation                  | 1.5s     | 8.3s       |
| 7. Diagnosis panel entrance                    | 0.5s     | ~9s        |

Total: **8-10 seconds**

**Rationale**: Each stage is long enough to observe clearly, but the total duration doesn't feel excessively slow.

### Decision 3: Spring Physics Adjustment

Current spring settings (`stiffness: 300, damping: 30`) are too "snappy". Use softer springs:

- `stiffness: 50-80` for slower, more graceful movement
- `damping: 15-20` for gentle deceleration
- Consider `mass` property for heavier, more deliberate motion

**Alternatives considered**:

- Pure duration-based transitions: Less natural feel
- CSS animations: Less control, harder to sequence

### Decision 4: Staggered Exit Animation

When multiple exons are deleted, they should fade out with a slight stagger (e.g., 100ms between each exon) to create a "wave" effect rather than all disappearing simultaneously.

**Rationale**: Staggering draws attention to each deleted exon individually, reinforcing which exons are being removed.

### Decision 5: Replay Animation Button

Add a "Replay Animation" button that allows users to re-watch the deletion visualization sequence. The button:

- Appears after the initial animation sequence completes
- Resets the visualization to show all 79 exons
- Triggers the full animation sequence again with the same deletion range
- Disappears during playback and replay transition, reappears when complete

**Implementation approach**: The replay works by combining two mechanisms:

1. **Data clearing**: Clear the deletion state (so deletedExons becomes empty)
2. **Key-based remounting**: Increment a key on SvgRenderer to force complete unmount/remount
3. This ensures Framer Motion starts fresh with no residual animation state
4. After the component remounts with all 79 exons visible, re-apply the stored deletion
5. The animation then plays naturally as if it were a fresh deletion

**Why both mechanisms are needed**:

- Data clearing alone won't work: Framer Motion maintains internal animation state and would animate FROM the collapsed positions
- Key remounting alone won't work: The exons would still be marked as deleted if we don't clear the deletion state
- Combining both ensures a true visual reset with all exons at their original positions

**Rationale**: Educational tools benefit from repetition. Users may want to re-watch the animation to better understand the deletion process without having to clear and re-enter the deletion range. This approach ensures the animation plays from the true beginning, with all exons visible before the deletion starts.

## Risks / Trade-offs

| Risk                                           | Mitigation                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------- |
| Animations feel too slow                       | Make durations configurable; test with real users                      |
| Slower animations increase perceived wait time | Ensure visual interest during animations (smooth motion, clear stages) |
| Performance impact with longer animations      | Spring animations are GPU-accelerated via `willChange: transform`      |
| User abandons mid-animation                    | Keep total time under 10 seconds; future: add skip button              |

## Migration Plan

1. Create animation config file with new timing constants
2. Update SvgRenderer with new transition settings
3. Update VisualizerContainer with coordinated diagnosis panel timing
4. Test with reduced motion preference enabled
5. Manual browser testing to confirm timing feels educational

## Open Questions

1. Should we add visual feedback during scroll (e.g., briefly highlighting the deletion range before the animation begins)?
