# Tasks: Enhance Animation Pacing

## 1. Animation Configuration

- [x] 1.1 Create `lib/animation/animation-config.ts` with centralized timing constants
- [x] 1.2 Define animation sequence stages with durations (scroll, exit, collapse, indicator, panel)
- [x] 1.3 Define spring physics presets (soft spring for slow animations)
- [x] 1.4 Export reduced motion variants for each animation

## 2. Auto-Scroll Enhancement

- [x] 2.1 Update `SvgRenderer` scroll behavior to use configurable duration
- [x] 2.2 Ensure scroll completes before deletion animation begins
- [x] 2.3 Add smooth scroll polyfill if needed for consistent cross-browser behavior

## 3. Exon Exit Animation

- [x] 3.1 Update exit transition in `SvgRenderer` to use slower fade-out (1.5-2s)
- [x] 3.2 Implement staggered exit for multiple deleted exons (100ms stagger)
- [x] 3.3 Coordinate exit animation delay to start after scroll completes

## 4. Layout Collapse Animation

- [x] 4.1 Update `layoutTransition` in `SvgRenderer` with softer spring physics
- [x] 4.2 Increase layout animation duration to 2-3 seconds
- [x] 4.3 Add appropriate delay so collapse starts after exit animation

## 5. Break Site Indicator Animation

- [x] 5.1 Update indicator appearance delay to wait for layout collapse
- [x] 5.2 Extend pulse animation duration for clearer visibility
- [x] 5.3 Ensure indicator reference is scrolled into view if needed

## 6. Diagnosis Panel Timing

- [x] 6.1 Update `VisualizerContainer` panel animation to coordinate with sequence
- [x] 6.2 Panel should appear after break site indicator is visible
- [x] 6.3 Adjust spring physics for smoother panel entrance

## 7. Replay Animation Button

- [x] 7.1 Create `ReplayButton` component with appropriate styling
- [x] 7.2 Add animation state tracking (idle, playing, complete) to manage button visibility
- [x] 7.3 Implement replay logic that clears deletion, shows all exons, then re-applies deletion to trigger animation
- [x] 7.4 Hide button during animation playback and replay transition, show when complete
- [x] 7.5 Position button appropriately within the visualization area

## 8. Reduced Motion Support

- [x] 8.1 Verify all new animations respect `useReducedMotion` hook
- [x] 8.2 Ensure reduced motion variants skip to final state instantly
- [x] 8.3 Test with `prefers-reduced-motion: reduce` enabled

## 9. Testing

- [x] 9.1 Update existing animation tests to account for new timing
- [x] 9.2 Add unit tests for animation config exports
- [x] 9.3 Add unit tests for ReplayButton component
- [x] 9.4 Add integration test for replay functionality
- [ ] 9.5 Manual browser verification: confirm total sequence is 5-10 seconds
- [ ] 9.6 Manual browser verification: confirm replay button appears after animation and works correctly
- [ ] 9.7 Performance testing: confirm 60fps maintained during animations
- [ ] 9.8 Cross-browser testing (Chrome, Firefox, Safari/Edge)

## 10. Documentation

- [x] 10.1 Add JSDoc comments to animation config explaining each constant
- [x] 10.2 Update any relevant component comments about animation timing
- [x] 10.3 Document replay button usage in component JSDoc
