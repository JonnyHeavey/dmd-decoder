import { describe, it, expect } from "vitest";
import {
  ANIMATION_DURATIONS,
  ANIMATION_DELAYS,
  SPRING_PRESETS,
  getExitTransition,
  getLayoutTransition,
  getIndicatorTransition,
  getPanelTransition,
  TOTAL_ANIMATION_DURATION_SECONDS,
} from "../animation-config";

describe("animation-config", () => {
  describe("ANIMATION_DURATIONS", () => {
    it("should have all required duration constants", () => {
      expect(ANIMATION_DURATIONS.SCROLL).toBeGreaterThan(0);
      expect(ANIMATION_DURATIONS.HIGHLIGHT).toBeGreaterThan(0);
      expect(ANIMATION_DURATIONS.EXIT).toBeGreaterThan(0);
      expect(ANIMATION_DURATIONS.EXIT_STAGGER).toBeGreaterThan(0);
      expect(ANIMATION_DURATIONS.COLLAPSE).toBeGreaterThan(0);
      expect(ANIMATION_DURATIONS.INDICATOR_FADE).toBeGreaterThan(0);
      expect(ANIMATION_DURATIONS.INDICATOR_PULSE).toBeGreaterThan(0);
      expect(ANIMATION_DURATIONS.PANEL_ENTRANCE).toBeGreaterThan(0);
    });

    it("should have reasonable duration values (not too fast)", () => {
      // Exit animation should be at least 1.5 seconds for visibility
      expect(ANIMATION_DURATIONS.EXIT).toBeGreaterThanOrEqual(1.5);

      // Collapse should be at least 2 seconds for comprehension
      expect(ANIMATION_DURATIONS.COLLAPSE).toBeGreaterThanOrEqual(2);
    });
  });

  describe("ANIMATION_DELAYS", () => {
    it("should have cumulative delays that make sense", () => {
      // Each delay should be >= previous delay
      expect(ANIMATION_DELAYS.HIGHLIGHT).toBeGreaterThanOrEqual(
        ANIMATION_DELAYS.SCROLL,
      );
      expect(ANIMATION_DELAYS.EXIT).toBeGreaterThanOrEqual(
        ANIMATION_DELAYS.HIGHLIGHT,
      );
      expect(ANIMATION_DELAYS.COLLAPSE).toBeGreaterThanOrEqual(
        ANIMATION_DELAYS.EXIT,
      );
      expect(ANIMATION_DELAYS.INDICATOR).toBeGreaterThanOrEqual(0);
      expect(ANIMATION_DELAYS.PANEL).toBeGreaterThanOrEqual(
        ANIMATION_DELAYS.COLLAPSE,
      );
    });
  });

  describe("SPRING_PRESETS", () => {
    it("should have soft spring with low stiffness", () => {
      expect(SPRING_PRESETS.SOFT.type).toBe("spring");
      expect(SPRING_PRESETS.SOFT.stiffness).toBeLessThan(100);
      expect(SPRING_PRESETS.SOFT.damping).toBeGreaterThan(0);
    });

    it("should have medium spring", () => {
      expect(SPRING_PRESETS.MEDIUM.type).toBe("spring");
      expect(SPRING_PRESETS.MEDIUM.stiffness).toBeGreaterThan(
        SPRING_PRESETS.SOFT.stiffness,
      );
    });

    it("should have snappy spring with high stiffness", () => {
      expect(SPRING_PRESETS.SNAPPY.type).toBe("spring");
      expect(SPRING_PRESETS.SNAPPY.stiffness).toBeGreaterThan(
        SPRING_PRESETS.MEDIUM.stiffness,
      );
    });
  });

  describe("getExitTransition", () => {
    it("should return zero duration for reduced motion", () => {
      const transition = getExitTransition(0, true);
      expect(transition.duration).toBe(0);
    });

    it("should return configured duration for normal motion", () => {
      const transition = getExitTransition(0, false);
      expect(transition.duration).toBe(ANIMATION_DURATIONS.EXIT);
    });

    it("should apply stagger delay based on index", () => {
      const transition0 = getExitTransition(0, false);
      const transition1 = getExitTransition(1, false);
      const transition2 = getExitTransition(2, false);

      expect(transition1.delay).toBeGreaterThan(transition0.delay!);
      expect(transition2.delay).toBeGreaterThan(transition1.delay!);

      // Verify stagger amount (use toBeCloseTo for floating point comparison)
      const staggerDiff = transition1.delay! - transition0.delay!;
      expect(staggerDiff).toBeCloseTo(ANIMATION_DURATIONS.EXIT_STAGGER, 10);
    });
  });

  describe("getLayoutTransition", () => {
    it("should return zero duration for reduced motion", () => {
      const transition = getLayoutTransition(true);
      expect(transition.duration).toBe(0);
    });

    it("should return spring transition for normal motion", () => {
      const transition = getLayoutTransition(false);
      expect(transition.type).toBe("spring");
      expect(transition.delay).toBe(ANIMATION_DELAYS.COLLAPSE);
    });
  });

  describe("getIndicatorTransition", () => {
    it("should return zero duration for reduced motion", () => {
      const transition = getIndicatorTransition(true);
      expect(transition.duration).toBe(0);
    });

    it("should return opacity and scale transitions for normal motion", () => {
      const transition = getIndicatorTransition(false);
      expect(transition.opacity).toBeDefined();
      expect(transition.scale).toBeDefined();
      if (typeof transition.opacity === "object") {
        expect(transition.opacity.delay).toBe(ANIMATION_DELAYS.INDICATOR);
      }
    });
  });

  describe("getPanelTransition", () => {
    it("should return zero duration for reduced motion", () => {
      const transition = getPanelTransition(true);
      expect(transition.duration).toBe(0);
    });

    it("should return spring transition with delay for normal motion", () => {
      const transition = getPanelTransition(false);
      expect(transition.type).toBe("spring");
      expect(transition.delay).toBe(ANIMATION_DELAYS.PANEL);
    });
  });

  describe("TOTAL_ANIMATION_DURATION_SECONDS", () => {
    it("should be between 5-10 seconds as per design spec", () => {
      expect(TOTAL_ANIMATION_DURATION_SECONDS).toBeGreaterThanOrEqual(5);
      expect(TOTAL_ANIMATION_DURATION_SECONDS).toBeLessThanOrEqual(10);
    });

    it("should account for panel delay and entrance", () => {
      const expectedTotal =
        ANIMATION_DELAYS.PANEL + ANIMATION_DURATIONS.PANEL_ENTRANCE;
      expect(TOTAL_ANIMATION_DURATION_SECONDS).toBe(expectedTotal);
    });
  });
});
