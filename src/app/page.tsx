import Link from "next/link";
import { Decoder } from "@/components/decoder/decoder";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="mb-8 max-w-2xl sm:mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-[40px] sm:leading-[1.1]">
          DMD Decoder
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-pretty">
          A plain-language guide to exon deletions in the DMD gene. Changes in this gene
          cause Duchenne and Becker muscular dystrophy.
        </p>
        <p className="mt-3 text-[17px] leading-relaxed text-pretty text-muted-foreground">
          Enter a deletion, for example exons 45–50, to see what it usually means, and
          why.
        </p>
        <p className="mt-3 text-[15px] text-muted-foreground">
          New to these terms?{" "}
          <Link
            href="/key-terms"
            className="rounded-sm text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
          >
            See them explained
          </Link>
        </p>
      </div>
      <Decoder />
    </main>
  );
}
