"use client";

import { DeletionInput } from "@/components/deletion-input/DeletionInput";
import { DiagnosisPanel } from "@/components/diagnosis/DiagnosisPanel";
import { useDmdLogic } from "@/lib/dmd/use-dmd-logic";
import { SvgRenderer } from "./SvgRenderer";
import { cn } from "@/lib/utils";
import { AnimationProvider } from "@/components/providers/AnimationProvider";
import { m, AnimatePresence } from "framer-motion";

export const VisualizerContainer = () => {
  const { exons, deletedExons, setDeletion, clearDeletion, deletion, result } = useDmdLogic();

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
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                  delay: 0.5 // Delay slightly to appear after exon collapse logic starts
                }}
              >
                <DiagnosisPanel result={result} deletion={deletion} />
              </m.div>
            )}
          </AnimatePresence>
        </div>

        <div className={cn("w-full overflow-x-auto p-4 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800")}>
          <SvgRenderer 
            exons={exons} 
            deletedExonIds={deletedExons} 
            deletion={deletion} 
            isMatch={result ? result.diagnosis === "Becker" : undefined}
          />
        </div>
      </div>
    </AnimationProvider>
  );
};
