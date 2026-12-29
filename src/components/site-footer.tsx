const SOURCES = [
  {
    label: "NCBI RefSeq NM_004006.3",
    note: "exon boundaries and DNA sequence",
    href: "https://www.ncbi.nlm.nih.gov/nuccore/NM_004006.3",
  },
  {
    label: "UniProt P11532",
    note: "protein regions",
    href: "https://www.uniprot.org/uniprotkb/P11532/entry",
  },
  {
    label: "Monaco et al., Genomics 1988",
    note: "the reading-frame rule",
    href: "https://doi.org/10.1016/0888-7543(88)90113-9",
  },
  {
    label: "Aartsma-Rus et al., Muscle & Nerve 2006",
    note: "how often the rule holds",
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

export function SiteFooter() {
  return (
    <footer id="sources" className="mt-16 scroll-mt-20 border-t border-border">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:grid-cols-2 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold">Where the data comes from</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {SOURCES.map(({ label, note, href }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
                  {label}
                </a>{" "}
                — {note}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Support and information</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {SUPPORT.map(({ label, href }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs leading-relaxed text-subtle-foreground sm:col-span-2">
          DMD Decoder is an educational tool. It does not give medical advice and is not a
          substitute for a consultation with a qualified clinician. Everything runs in
          your browser; nothing you enter is sent anywhere.
        </p>
      </div>
    </footer>
  );
}
