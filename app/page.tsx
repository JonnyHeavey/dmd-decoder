import type { Metadata } from 'next'
import { VisualizerContainer } from "@/components/visualizer/VisualizerContainer";

export const metadata: Metadata = {
  title: "DMD Decoder",
  description:
    "Visualize DMD gene exons and understand Duchenne vs Becker diagnoses",
};

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-8 lg:p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          DMD Decoder
        </h1>
      </div>
      
      <div className="w-full max-w-5xl">
        <p className="mb-4 text-slate-600 dark:text-slate-400">
          DMD Gene Exon Structure (Exons 1-79)
        </p>
        <VisualizerContainer />
      </div>
    </main>
  );
}
