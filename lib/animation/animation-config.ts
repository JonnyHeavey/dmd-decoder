/**
 * Centralized animation configuration for DMD Decoder visualization.
 *
 * This file defines all animation timing constants and spring physics presets
 * for the deletion visualization sequence. The goal is to create an educational
 * experience where users can clearly observe and understand each stage of the
 * deletion process.
 *
 * Total sequence duration: ~8-10 seconds
 */

import { Transition } from "framer-motion";

/**
 * Animation sequence stage durations (in seconds)
 */
export const ANIMATION_DURATIONS = {
  /** Auto-scroll to deletion area */
  SCROLL: 0.8,

  /** Optional highlight flash for deleted exons before fade-out */
  HIGHLIGHT: 0.3,

  /** Fade-out duration for deleted exons */
  EXIT: 1.8,

  /** Stagger delay between each exon exit (creates wave effect) */
  EXIT_STAGGER: 0.1,

  /** Layout collapse animation (remaining exons close the gap) */
  COLLAPSE: 2.5,

  /** Break site indicator fade-in */
  INDICATOR_FADE: 0.5,

  /** Break site pulse animation */
  INDICATOR_PULSE: 1.5,

  /** Diagnosis panel entrance */
  PANEL_ENTRANCE: 0.5,
} as const;

/**
 * Cumulative delays for coordinating animation sequence stages
 */
export const ANIMATION_DELAYS = {
  /** Scroll starts immediately */
  SCROLL: 0,

  /** Highlight starts after scroll */
  HIGHLIGHT: ANIMATION_DURATIONS.SCROLL,

  /** Exit starts after scroll + highlight */
  EXIT: ANIMATION_DURATIONS.SCROLL + ANIMATION_DURATIONS.HIGHLIGHT,

  /** Collapse starts after exit completes */
  COLLAPSE:
    ANIMATION_DURATIONS.SCROLL +
    ANIMATION_DURATIONS.HIGHLIGHT +
    ANIMATION_DURATIONS.EXIT,

  /** Indicator appears after collapse starts (overlaps for smoother flow) */
  INDICATOR:
    ANIMATION_DURATIONS.SCROLL +
    ANIMATION_DURATIONS.HIGHLIGHT +
    ANIMATION_DURATIONS.EXIT +
    ANIMATION_DURATIONS.COLLAPSE * 0.7,

  /** Panel appears after indicator is visible */
  PANEL:
    ANIMATION_DURATIONS.SCROLL +
    ANIMATION_DURATIONS.HIGHLIGHT +
    ANIMATION_DURATIONS.EXIT +
    ANIMATION_DURATIONS.COLLAPSE,
} as const;

/**
 * Spring physics presets for different animation types
 */
export const SPRING_PRESETS = {
  /** Soft, graceful spring for layout collapse */
  SOFT: {
    type: "spring" as const,
    stiffness: 60,
    damping: 18,
    mass: 1,
  },

  /** Medium spring for panel entrance */
  MEDIUM: {
    type: "spring" as const,
    stiffness: 150,
    damping: 20,
    mass: 0.8,
  },

  /** Snappy spring for indicator pulse */
  SNAPPY: {
    type: "spring" as const,
    stiffness: 300,
    damping: 25,
  },
} as const;

/**
 * Get the exit transition for deleted exons with optional stagger
 * @param index - Index of the exon in the deletion range (for staggering)
 * @param shouldReduceMotion - Whether to use reduced motion
 */
export function getExitTransition(
  index: number = 0,
  shouldReduceMotion: boolean = false,
): Transition {
  if (shouldReduceMotion) {
    return { duration: 0 };
  }

  return {
    duration: ANIMATION_DURATIONS.EXIT,
    delay: ANIMATION_DELAYS.EXIT + index * ANIMATION_DURATIONS.EXIT_STAGGER,
    ease: "easeInOut",
  };
}

/**
 * Get the layout transition for remaining exons closing the gap
 * @param shouldReduceMotion - Whether to use reduced motion
 */
export function getLayoutTransition(
  shouldReduceMotion: boolean = false,
): Transition {
  if (shouldReduceMotion) {
    return { duration: 0 };
  }

  return {
    ...SPRING_PRESETS.SOFT,
    delay: ANIMATION_DELAYS.COLLAPSE,
  };
}

/**
 * Get the indicator appearance transition
 * @param shouldReduceMotion - Whether to use reduced motion
 */
export function getIndicatorTransition(shouldReduceMotion: boolean = false) {
  if (shouldReduceMotion) {
    return { duration: 0 };
  }

  return {
    opacity: {
      delay: ANIMATION_DELAYS.INDICATOR,
      duration: ANIMATION_DURATIONS.INDICATOR_FADE,
    },
    scale: {
      delay: ANIMATION_DELAYS.INDICATOR + ANIMATION_DURATIONS.INDICATOR_FADE,
      duration: ANIMATION_DURATIONS.INDICATOR_PULSE / 3,
      repeat: 2,
      ease: "easeInOut",
    },
  };
}

/**
 * Get the diagnosis panel entrance transition
 * @param shouldReduceMotion - Whether to use reduced motion
 */
export function getPanelTransition(
  shouldReduceMotion: boolean = false,
): Transition {
  if (shouldReduceMotion) {
    return { duration: 0 };
  }

  return {
    ...SPRING_PRESETS.MEDIUM,
    delay: ANIMATION_DELAYS.PANEL,
  };
}

/**
 * Total animation sequence duration (in milliseconds)
 * Used for replay button timing
 */
export const TOTAL_ANIMATION_DURATION =
  ANIMATION_DELAYS.PANEL + ANIMATION_DURATIONS.PANEL_ENTRANCE;

/**
 * Total animation sequence duration in seconds
 */
export const TOTAL_ANIMATION_DURATION_SECONDS = TOTAL_ANIMATION_DURATION;
