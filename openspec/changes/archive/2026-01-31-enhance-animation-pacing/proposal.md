# Change: Enhance Animation Pacing for User Comprehension

## Why

The current deletion visualization animations complete in approximately 1-1.5 seconds total, which is far too fast for users to perceive and understand the process. For an educational medical tool designed to help families understand complex genetic concepts, the animation should take **5-10 seconds** to allow users to:

1. Observe which exons are being deleted
2. Watch the deletion process unfold step-by-step
3. See the remaining exons close the gap
4. Understand the break site and diagnosis result

The rushed animations defeat the educational purpose of the visualization.

## What Changes

- **Slow down exon exit animation**: Extend the fade-out and shrink animation to 1-2 seconds per batch
- **Slow down layout collapse**: Extend the spring animation for remaining exons closing the gap to 2-3 seconds
- **Sequential animation stages**: Ensure clear separation between:
  1. Auto-scroll to deletion area (1s)
  2. Deleted exons fading out (2s)
  3. Remaining exons collapsing (2-3s)
  4. Break site indicator appearing with pulse (1-2s)
- **Add replay animation button**: Allow users to re-watch the deletion animation sequence without re-entering the deletion range
- **Add animation duration configuration**: Allow timing to be adjusted from a central configuration
- **Maintain reduced motion support**: Reduced motion users should still see instant transitions

## Impact

- **Affected specs**: `animation`
- **Affected code**:
  - `components/visualizer/SvgRenderer.tsx` (layout and exit animations)
  - `components/visualizer/VisualizerContainer.tsx` (diagnosis panel timing, replay button)
  - New animation config/constants file
- **User experience**: Significantly improved comprehension of the deletion visualization process
- **No breaking changes**: Existing functionality preserved, only timing adjusted and replay button added
