import { DiagnosisResult } from "@/lib/dmd/types";
import { cn } from "@/lib/utils";

interface DiagnosisPanelProps {
  result: DiagnosisResult | null;
  deletion: { start: number; end: number } | null;
}

export function DiagnosisPanel({ result, deletion }: DiagnosisPanelProps) {
  if (!result || !deletion) {
    return null;
  }

  const isDuchenne = result.diagnosis === "Duchenne";

  return (
    <div
      className={cn(
        "rounded-lg border p-6 my-6 transition-colors",
        isDuchenne
          ? "bg-red-100 border-red-500 text-red-800"
          : "bg-green-100 border-green-500 text-green-800"
      )}
      role="alert"
      aria-live="polite"
    >
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold uppercase tracking-wide">
          Diagnosis Result
        </h2>
        
        <div className="flex items-center gap-4">
          <div
            className={cn(
              "px-4 py-2 rounded-md font-bold text-white text-lg shadow-sm",
              isDuchenne ? "bg-red-600" : "bg-green-600"
            )}
          >
            {result.diagnosis.toUpperCase()}
          </div>
          <div className="text-lg font-medium opacity-90">
            {result.frameStatus}
          </div>
        </div>

        {result.reason && (
           <div className="mt-2 p-4 bg-white/50 rounded border border-black/5">
             <p className="font-medium text-base leading-relaxed">
               {result.reason}
             </p>
           </div>
        )}
      </div>
    </div>
  );
}
