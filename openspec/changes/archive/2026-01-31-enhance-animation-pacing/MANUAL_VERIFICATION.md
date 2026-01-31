# Manual Verification Guide: Enhanced Animation Pacing

This document provides instructions for manually verifying the enhanced animation pacing feature.

## Prerequisites

- Dev server running on `http://localhost:3000` or `http://localhost:3001`
- Browser with developer tools (Chrome, Firefox, Edge, or Safari)

## Test Scenarios

### 1. Basic Animation Sequence (5-10 seconds total)

**Steps:**

1. Navigate to the application
2. Enter a deletion range (e.g., Start: 45, End: 50)
3. Click "Apply Deletion"
4. Observe the animation sequence

**Expected Behavior:**

- **Auto-scroll** (~0.8s): Page smoothly scrolls to the deletion area
- **Exit animation** (~1.8s): Deleted exons (45-50) fade out with opacity and scale reduction
- **Layout collapse** (~2.5s): Remaining exons smoothly close the gap with soft spring physics
- **Break site indicator** (~2s): Indicator fades in and pulses between exons 44 and 51
- **Diagnosis panel** (~0.5s): Panel slides in from above showing the diagnosis result

**Total duration:** Approximately 8-10 seconds

### 2. Replay Animation Button

**Steps:**

1. Complete Test Scenario 1
2. Wait for the animation to finish completely
3. Look for the "Replay Animation" button below the visualization
4. Click the "Replay Animation" button

**Expected Behavior:**

- Button appears after ~8-10 seconds (when animation completes)
- Button has a rotate icon and "Replay Animation" text
- Clicking the button:
  1. Button immediately disappears
  2. Visualization instantly resets - all 79 exons appear at their original positions (no animation for the reset)
  3. After ~150ms, the deletion animation plays from the beginning
  4. Full animation sequence completes (~8-10 seconds)
  5. Button reappears when animation finishes

**Note:** The reset is intentionally instant (no animation) to clearly distinguish between "ending the previous view" and "starting the new animation". This prevents confusion about which direction the exons are moving.

### 3. Reduced Motion Support

**Steps:**

1. Enable reduced motion in your OS:
   - **Windows:** Settings > Accessibility > Visual effects > Animation effects (turn off)
   - **macOS:** System Preferences > Accessibility > Display > Reduce motion (check)
   - **Linux:** Varies by desktop environment
2. Refresh the page
3. Enter a deletion range and click "Apply Deletion"

**Expected Behavior:**

- All animations complete instantly (no delays or transitions)
- Final state is immediately visible
- Replay button appears immediately after applying deletion

### 4. Different Deletion Ranges

Test with various deletion ranges to ensure animations work correctly:

**Test Cases:**

- Small deletion (1-2 exons): e.g., Del 45-46
- Medium deletion (5-10 exons): e.g., Del 45-50
- Large deletion (20+ exons): e.g., Del 45-65
- Edge cases:
  - Deletion including Exon 1: e.g., Del 1-5
  - Deletion including Exon 79: e.g., Del 75-79

**Expected Behavior:**

- All animations should work smoothly regardless of deletion size
- Timing should remain consistent
- No visual glitches or layout issues

### 5. Performance Verification

**Steps:**

1. Open browser DevTools (F12)
2. Go to Performance tab
3. Start recording
4. Apply a deletion
5. Wait for animation to complete
6. Stop recording
7. Analyze the timeline

**Expected Behavior:**

- Frame rate should stay at or near 60 FPS throughout the animation
- No significant frame drops or jank
- Smooth transitions without stuttering

### 6. Cross-Browser Testing

Test the same scenarios in multiple browsers:

- Chrome/Edge (Chromium)
- Firefox
- Safari (if on macOS)

**Expected Behavior:**

- Animations should look and feel consistent across browsers
- Timing should be approximately the same
- No browser-specific visual issues

## Known Limitations

1. **Staggered Exit:** Due to the current data flow architecture, deleted exons exit simultaneously rather than with a stagger effect. This is a known limitation that could be addressed in a future enhancement by modifying the parent component's deletion logic.

2. **Scroll Polyfill:** The current implementation uses native `scrollIntoView` with smooth behavior. Some older browsers may not support smooth scrolling.

## Reporting Issues

If you encounter any issues during manual verification, please document:

- Browser and version
- OS and version
- Deletion range used
- Description of the issue
- Screenshots or screen recording if possible
- Console errors (if any)

## Success Criteria

The feature is considered successfully implemented if:

- ✅ Total animation sequence takes 5-10 seconds
- ✅ Each animation stage is clearly visible and separated
- ✅ Replay button appears after animation completes
- ✅ Replay button successfully triggers the animation again
- ✅ Reduced motion preference is respected
- ✅ Performance remains smooth (60 FPS)
- ✅ Works consistently across major browsers
