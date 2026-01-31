"use client";

import { DeletionInput } from "@/components/deletion-input/DeletionInput";
import { DiagnosisPanel } from "@/components/diagnosis/DiagnosisPanel";
import { useDmdLogic } from "@/lib/dmd/use-dmd-logic";
import { SvgRenderer } from "./SvgRenderer";
import { ReplayButton } from "./ReplayButton";
import { cn } from "@/lib/utils";
import { AnimationProvider } from "@/components/providers/AnimationProvider";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { getPanelTransition, TOTAL_ANIMATION_DURATION_SECONDS } from "@/lib/animation/animation-config";
import { useState, useEffect, useRef, useCallback } from "react";

type AnimationState = "idle" | "playing" | "complete";

/**
 * VisualizerContainer orchestrates the DMD gene visualization and deletion animation.
 * 
 * Animation State Machine:
 * - idle: No deletion applied, showing all 79 exons
 * - playing: Deletion animation in progress
 * - complete: Animation finished, replay button visible
 * 
 * Replay Mechanism:
 * To properly replay the animation, we need to:
 * 1. Store the deletion range we want to replay
 * 2. Clear the deletion data (so deletedExons becomes empty)
 * 3. Force a complete remount of SvgRenderer using a key change
 *    (this ensures Framer Motion starts fresh with no residual animation state)
 * 4. After the component remounts with all exons visible, re-apply the deletion
 * 
 * This ensures the animation truly starts from scratch with all 79 exons
 * in their original positions.
 */
export const VisualizerContainer = () => {
  const { exons, deletedExons, setDeletion, clearDeletion, deletion, result } = useDmdLogic();
  const shouldReduceMotion = useReducedMotion();
  const [animationState, setAnimationState] = useState<AnimationState>("idle");
  
  // Key to force complete remount of SvgRenderer (resets all animation state)
  const [rendererKey, setRendererKey] = useState(0);
  
  // Replay state management
  const [isReplaying, setIsReplaying] = useState(false);
  const pendingReplayRef = useRef<{ start: number; end: number } | null>(null);
  
  // Timer refs for cleanup
  const animationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const replayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (animationTimerRef.current) {
        clearTimeout(animationTimerRef.current);
      }
      if (replayTimerRef.current) {
        clearTimeout(replayTimerRef.current);
      }
    };
  }, []);

  // Track animation state based on deletion changes
  useEffect(() => {
    // Clear any existing animation timer
    if (animationTimerRef.current) {
      clearTimeout(animationTimerRef.current);
      animationTimerRef.current = null;
    }

    if (deletion && !shouldReduceMotion) {
      // Animation is playing
      setAnimationState("playing");
      
      // Set timer to mark animation as complete
      animationTimerRef.current = setTimeout(() => {
        setAnimationState("complete");
        setIsReplaying(false);
      }, TOTAL_ANIMATION_DURATION_SECONDS * 1000);
    } else if (deletion && shouldReduceMotion) {
      // Reduced motion: skip directly to complete
      setAnimationState("complete");
      setIsReplaying(false);
    } else if (!deletion && !isReplaying) {
      // No deletion and not in replay transition: idle state
      setAnimationState("idle");
    }
    // When isReplaying is true and deletion is null, we're in the middle of
    // the replay transition - maintain the "playing" state
  }, [deletion, shouldReduceMotion, isReplaying]);

  // Handle the replay transition: after clearing deletion and forcing remount,
  // wait briefly then re-apply the deletion
  useEffect(() => {
    if (isReplaying && !deletion && pendingReplayRef.current) {
      // Clear any existing replay timer
      if (replayTimerRef.current) {
        clearTimeout(replayTimerRef.current);
      }

      // After a brief delay (allowing React to fully render the fresh component
      // with all 79 exons visible), re-apply the deletion to trigger animation
      replayTimerRef.current = setTimeout(() => {
        if (pendingReplayRef.current) {
          setDeletion(pendingReplayRef.current.start, pendingReplayRef.current.end);
          pendingReplayRef.current = null;
        }
      }, 150); // Slightly longer delay to ensure full render cycle
    }
  }, [isReplaying, deletion, setDeletion]);

  /**
   * Replay the deletion animation from the very beginning.
   * 
   * To achieve a true reset:
   * 1. Store the current deletion range
   * 2. Increment the renderer key (forces complete remount, clearing all Framer Motion state)
   * 3. Clear the deletion (makes all exons visible in the new component instance)
   * 4. An effect will then re-apply the deletion after the component has rendered
   */
  const handleReplay = useCallback(() => {
    if (!deletion) return;
    
    // Store the deletion range for re-application
    pendingReplayRef.current = { start: deletion.start, end: deletion.end };
    
    // Mark as replaying (prevents state from going to "idle" during transition)
    setIsReplaying(true);
    setAnimationState("playing");
    
    // IMPORTANT: Increment key BEFORE clearing deletion
    // This forces a complete remount of SvgRenderer with fresh animation state
    setRendererKey(prev => prev + 1);
    
    // Clear the deletion so the new component instance shows all 79 exons
    clearDeletion();
  }, [deletion, clearDeletion]);

  return (
    <AnimationProvider>
      <div className="flex flex-col items-center w-full max-w-6xl mx-auto space-y-6">
        <DeletionInput
          onApply={setDeletion}
          onClear={clearDeletion}
          currentDeletion={deletion}
        />

        <div className="w-full">
          <AnimatePresence>
            {result && deletion && (
              <m.div
                key="diagnosis-panel"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={getPanelTransition(shouldReduceMotion ?? false)}
              >
                <DiagnosisPanel result={result} deletion={deletion} />
              </m.div>
            )}
          </AnimatePresence>
        </div>

        <div className={cn("w-full overflow-x-auto p-4 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800")}>
          {/* 
            Key is critical here: changing it forces a complete remount of SvgRenderer,
            which resets all Framer Motion animation state. This ensures that on replay,
            all exons start at their original positions without any residual animation.
          */}
          <SvgRenderer 
            key={rendererKey}
            exons={exons} 
            deletedExonIds={deletedExons} 
            deletion={deletion} 
            isMatch={result ? result.diagnosis === "Becker" : undefined}
          />
        </div>
        
        {animationState === "complete" && deletion && !isReplaying && (
          <div className="flex justify-center">
            <ReplayButton onClick={handleReplay} />
          </div>
        )}
      </div>
    </AnimationProvider>
  );
};

