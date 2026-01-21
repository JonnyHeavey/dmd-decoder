"use client";

import { useDmdLogic } from "@/lib/dmd/use-dmd-logic";
import { SvgRenderer } from "./SvgRenderer";
import { cn } from "@/lib/utils";

export const VisualizerContainer = () => {
  const { exons } = useDmdLogic();

  return (
    <div className={cn("w-full overflow-x-auto p-4 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800")}>
      <SvgRenderer exons={exons} />
    </div>
  );
};
