# DMD Decoder

A plain-language guide to exon deletions in the DMD gene. Changes in this gene cause Duchenne and
Becker muscular dystrophy. Enter a deletion (for example exons 45–50) and it shows:

- **What it usually means.** The consequence for dystrophin as a plain heading, the term a
  report uses for it (in-frame or out-of-frame), the condition it is usually associated
  with and how far to trust that, then a picture of full-length dystrophin next to what the
  deletion is expected to leave.
- **Why.** The sum first: how many letters the deleted exons hold, and whether they divide
  into three-letter words with nothing left over. Then the exons either side of the deletion
  drawn as puzzle pieces that either fit or leave a gap. The real DNA letters at the new
  join, up to the stop signal if they have fallen out of step, are there on request.
- **Where to go next.** Who can say what a deletion means for a particular person, and the
  support organisations by name.

Each term is explained where it is first used. A separate page, **Key terms**, explains the
gene, exons, how a gene is read, in-frame and out-of-frame, and the two conditions in full.

It is an educational aid, not a diagnostic tool. It applies the reading-frame rule, which
describes what usually happens, and says so throughout.

## Medical accuracy

Nothing about the gene is typed in by hand.

- **Exon boundaries and sequence** are generated from the NCBI RefSeq record
  [NM_004006.3](https://www.ncbi.nlm.nih.gov/nuccore/NM_004006.3) (Dp427m, the MANE Select
  transcript that clinical exon numbering follows) by `npm run generate:reference`. The
  generator checks the record has 79 contiguous exons and an 11,058-letter coding sequence
  that starts with ATG and ends with a stop codon, and fails otherwise.
- **Frame status** is the reading-frame rule (Monaco et al., 1988): a deletion is in-frame
  when the exon before it ends at the same codon position that the exon after it starts at.
- **Protein consequences** are worked out by actually translating the joined sequence, not
  inferred from the frame. This catches the seven in-frame deletions whose join happens to
  spell a stop codon (for example exons 51–58), which the simple rule would get wrong.
- **Protein regions** follow the UniProt annotations for
  [P11532](https://www.uniprot.org/uniprotkb/P11532/entry) and are described as approximate.
- **Wording** never states a diagnosis. Outcomes are "usually associated with" a condition,
  deletions that include exon 1 or exon 79 get no prediction, and the page lists the rule's
  known limits. The tests assert this for the interpretation text.

The test suite checks every one of the 3,003 possible deletions with exons on both sides.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, React Compiler) and React 19, statically prerendered
- TypeScript 7, strict, with `noUncheckedIndexedAccess`
- Tailwind CSS 4 with design tokens in `src/app/globals.css`; light and dark themes
- [Motion](https://motion.dev) for the junction animation, honouring reduced-motion settings
- [Biome](https://biomejs.dev) for linting and formatting
- [Vitest](https://vitest.dev) and Testing Library

Everything runs in the browser. There is no backend and nothing a user enters leaves the page.

## Getting started

Requires Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command                      | What it does                                        |
| ---------------------------- | --------------------------------------------------- |
| `npm run check`              | Lint, typecheck and test                            |
| `npm test`                   | Run the test suite once                             |
| `npm run lint:fix`           | Lint and format with Biome, applying fixes          |
| `npm run build`              | Production build                                    |
| `npm run generate:reference` | Regenerate the gene reference data from NCBI        |

## How the code is organised

```
scripts/generate-reference.mjs   Builds the reference data from the NCBI record
src/lib/dmd/                     The domain: pure TypeScript, no React
  reference.generated.ts           Exon coordinates and sequence (generated)
  gene.ts                          Exons and their codon phases
  analysis.ts                      analyseDeletion() and readJunction()
  genetic-code.ts                  Codon table
  protein.ts                       Dystrophin regions
  interpretation.ts                Plain-language wording for a result
  parse.ts                         Reading "45-50" style input
src/components/decoder/          The tool's UI; each visualisation is one component
src/hooks/                       URL state (?del=45-50) and element measurement
src/app/                         Page shell, layout and design tokens
```

The domain layer knows nothing about the UI: components call `analyseDeletion()` and render
what it returns. A chosen deletion lives in the URL, so any result can be bookmarked or shared.

## Limits

Only deletions of whole exons are covered. Duplications, point mutations and changes within
an exon are not. See "What this tool cannot tell you" in the app for the full list.
