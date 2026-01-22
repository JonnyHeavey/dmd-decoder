"use client";

import { DeletionInput } from "@/components/deletion-input/DeletionInput";
import { useDmdLogic } from "@/lib/dmd/use-dmd-logic";
import { SvgRenderer } from "./SvgRenderer";
import { cn } from "@/lib/utils";

export const VisualizerContainer = () => {
  const { exons, deletedExons, setDeletion, clearDeletion, deletion } = useDmdLogic();

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto space-y-6">
      <DeletionInput
        onApply={setDeletion}
        onClear={clearDeletion}
        currentDeletion={deletion}
      />
      
      <div className={cn("w-full overflow-x-auto p-4 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800")}>
        <SvgRenderer exons={exons} deletedExonIds={deletedExons} />
      </div>
    </div>
  );
};
