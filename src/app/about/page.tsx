import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Limits } from "@/components/limits";

export const metadata: Metadata = {
  title: "About, limits and sources",
  description:
    "What DMD Decoder does, what it cannot tell you, and where its gene and protein data come from.",
};

const SOURCES = [
  {
    label: "NCBI RefSeq NM_004006.3",
    note: "exon boundaries and DNA sequence of the DMD gene’s muscle transcript",
    href: "https://www.ncbi.nlm.nih.gov/nuccore/NM_004006.3",
  },
  {
    label: "UniProt P11532",
    note: "the regions of the dystrophin protein (boundaries are approximate)",
    href: "https://www.uniprot.org/uniprotkb/P11532/entry",
  },
  {
    label: "Monaco et al., Genomics 1988",
    note: "the reading-frame rule",
    href: "https://doi.org/10.1016/0888-7543(88)90113-9",
  },
  {
    label: "Aartsma-Rus et al., Muscle & Nerve 2006",
    note: "how often the rule holds, and its exceptions",
    href: "https://doi.org/10.1002/mus.20586",
  },
] as const;

const SUPPORT = [
  { label: "Muscular Dystrophy UK", href: "https://www.musculardystrophyuk.org/" },
  { label: "Duchenne UK", href: "https://www.duchenneuk.org/" },
  {
    label: "Parent Project Muscular Dystrophy",
    href: "https://www.parentprojectmd.org/",
  },
  { label: "World Duchenne Organization", href: "https://www.worldduchenne.org/" },
] as const;

const linkClass =
  "rounded-sm text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground";

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-20 border-t border-border py-10"
    >
      <h2 id={`${id}-title`} className="mb-5 text-xl font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function About() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="pb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-[40px] sm:leading-[1.1]">
          About DMD Decoder
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-pretty text-muted-foreground">
          DMD Decoder is an educational aid for understanding a genetic report that
          describes a deletion of exons in the DMD gene. It shows what the deletion
          usually means for the dystrophin protein, and why.
        </p>
        <p className="mt-3 text-[17px] leading-relaxed text-pretty text-muted-foreground">
          It does not give medical advice. Please talk to your neuromuscular team or a
          genetic counsellor about what a result means for you or your child.
        </p>
        <p className="mt-3 text-[17px] leading-relaxed text-pretty text-muted-foreground">
          If you notice a mistake or something unclear, please{" "}
          <a
            href="https://github.com/JonnyHeavey/dmd-decoder/issues"
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            open an issue on GitHub
          </a>
          .
        </p>
        <Link href="/" className={`${linkClass} mt-5 inline-block text-[15px]`}>
          ← Back to the tool
        </Link>
      </div>

      <Section id="limits" title="What this tool cannot tell you">
        <Limits />
      </Section>

      <Section id="sources" title="Where the data comes from">
        <ul className="space-y-2.5 text-[15px] leading-relaxed text-muted-foreground">
          {SOURCES.map(({ label, note, href }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
                {label}
              </a>
              : {note}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="support" title="Support and information">
        <ul className="space-y-2.5 text-[15px]">
          {SUPPORT.map(({ label, href }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
