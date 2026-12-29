# Project Context

## Purpose

**DMD Decoder** translates complex genetic reports of Duchenne and Becker Muscular Dystrophy into clear, accessible visualizations. It helps families understand the specific mechanical difference between severe (Duchenne) and milder (Becker) diagnoses by visualizing the "Reading Frame" logic of the DMD gene—bridging the gap between clinical jargon and patient understanding.

## Tech Stack

- **Framework**: Next.js 16 (App Router, React Compiler), statically prerendered
- **Language**: TypeScript 7 (strict, `noUncheckedIndexedAccess`)
- **UI Library**: React 19
- **Styling**: Tailwind CSS 4; design tokens (colours, radii, shadows) in `src/app/globals.css`, light and dark themes via `next-themes`
- **UI Primitives**: small hand-written components in `src/components/ui/` in the shadcn style (`cva` + `cn`). Do not add a heavy component library (MUI, Chakra, AntD).
- **Typography**: Geist Sans and Geist Mono via the `geist` package (no network fetch at build)
- **Animation**: `motion` (import from `motion/react`). Must honour reduced-motion.
- **Linting/Formatting**: Biome
- **Testing**: Vitest + Testing Library
- **Package Manager**: npm

## Project Conventions

### Code Style

- **TypeScript**: Strict mode enabled
- **Imports**: Use `@/*` path alias for project root imports
- **Components**: Functional components with TypeScript types
- **Formatting**: Follow ESLint Next.js recommended rules
- **Naming**:
  - Files: kebab-case for routes, PascalCase for components
  - Components: PascalCase (e.g., `HomePage`)
  - Functions: camelCase
  - Types/Interfaces: PascalCase

### Architecture Patterns

#### General

- **Routing**: Next.js App Router (`/app` directory)
- **Styling**: Tailwind CSS utility classes
- **Fonts**: next/font for optimized font loading
- **Images**: next/image for optimized image handling
- **Metadata**: Export `metadata` object for SEO

#### Layering

| Layer        | Location                    | Responsibility                                                                                   |
| ------------ | --------------------------- | ------------------------------------------------------------------------------------------------ |
| **Reference**| `src/lib/dmd/reference.generated.ts` | Exon coordinates and sequence, generated from NCBI. Never edited by hand.               |
| **Domain**   | `src/lib/dmd/`              | Pure functions: `analyseDeletion`, `readJunction`, `interpret`. No React, no DOM.                |
| **State**    | `src/hooks/use-deletion-param.ts` | The chosen deletion lives in the URL (`?del=45-50`).                                        |
| **UI**       | `src/components/decoder/`   | One component per visualisation; they render what the domain returns and calculate nothing medical. |

**Constraint**: Do not put genetic or medical logic in components, and do not put wording about outcomes anywhere except `interpretation.ts`.

### Testing Strategy

- **Framework**: Vitest
- **Unit Tests**: Test pure functions (phase calculations, frame matching logic)
- **Validation Tests**: Must pass against the medical truth test cases
- **Test Location**: Co-locate tests with source files (`*.test.ts`) or in `__tests__` directories

### Git Workflow

- **Commit Convention**: [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat:` New features
  - `fix:` Bug fixes
  - `docs:` Documentation changes
  - `style:` Formatting (no code change)
  - `refactor:` Code restructuring
  - `test:` Adding/updating tests
  - `chore:` Maintenance tasks
- **Branch Naming**: `type/short-description` (e.g., `feat/exon-visualization`)

## Domain Context

### The DMD Gene & Dystrophin Protein

The **DMD gene** encodes the Dystrophin protein. The gene works like a sentence made of 3-letter words (codons) and is split into **79 segments called Exons**.

**The Core Rule**: For the gene to produce functional protein, the exons must link together perfectly to maintain the 3-letter reading rhythm.

### The Logic of "Phasing"

A boundary between two exons falls either between two codons or part-way through one. The
**phase** records where: an exon's end phase is the number of nucleotides of an unfinished
codon it carries at its end (0, 1 or 2), and its start phase is the number of nucleotides
of the current codon that earlier exons already supplied.

| End phase | Meaning                                  | Tile edge (right) | Next exon's left edge |
| --------- | ---------------------------------------- | ----------------- | --------------------- |
| **0**     | Ends on a complete codon                 | Flat              | Flat                  |
| **1**     | Ends one nucleotide into a codon         | Point             | Notch                 |
| **2**     | Ends two nucleotides into a codon        | Notch             | Point                 |

### The Connectivity Rule

Two exons join without disturbing the frame exactly when the first one's end phase equals
the second one's start phase. Equivalently, a deletion is in-frame when the number of coding
nucleotides removed is a multiple of three.

### What the rule does and does not say

| Frame        | Protein outcome                                              | Usually associated with |
| ------------ | ------------------------------------------------------------ | ----------------------- |
| Out-of-frame | Premature stop; little or no dystrophin                      | Duchenne (DMD)          |
| In-frame     | Shorter dystrophin with both ends intact                     | Becker (BMD)            |

This is a rule of thumb that holds in roughly nine cases out of ten (Aartsma-Rus et al.,
2006). The app must never present it as a diagnosis. Known exceptions include out-of-frame
deletions that are milder than predicted (e.g. exons 3-7), in-frame deletions that are more
severe (very large ones, or those affecting the ends of the protein), and in-frame deletions
whose join creates a stop codon (e.g. exons 51-58). Deletions that include exon 1 or exon 79
have no junction, so no frame prediction is made.

### Phase Calculation

**Do not guess phases or type in exon lengths.** They are derived from the coding (c.)
coordinates in NCBI RefSeq NM_004006.3:

```typescript
startPhase = (codingStart - 1) % 3;
endPhase = codingEnd % 3;
```

Only the coding part of an exon counts. Exon 1 contributes 31 coding nucleotides (the rest
is 5' UTR), so it ends at phase 1; exon 79 contributes 12 (the rest is 3' UTR).

### Validation Test Cases (Medical Truths)

| Deletion      | Frame        | Why                                                         |
| ------------- | ------------ | ----------------------------------------------------------- |
| **Del 45-50** | Out-of-frame | 871 nucleotides removed (remainder 1). Exon 44 ends phase 0; exon 51 starts phase 1. |
| **Del 45-47** | In-frame     | 474 nucleotides removed (158 codons). Exon 44 ends phase 0; exon 48 starts phase 0. |
| **Del 51**    | Out-of-frame | 233 nucleotides removed (remainder 2). Exon 50 ends phase 1; exon 52 starts phase 0. |
| **Del 51-58** | In-frame, but truncated | 1,359 nucleotides removed (453 codons), yet the hybrid codon at the join is a stop codon. |

## Important Constraints

- **Accuracy**: Medical/genetic calculations must be mathematically correct—no guessing
- **Accessibility**: Visualizations must be understandable by non-medical families
- **Offline-First**: No external API dependencies; all logic runs client-side
- **Neutral presentation**: Outcomes are not colour-coded as good or bad; they are distinguished by wording and shape
- **Not a diagnosis**: All outcome wording says "usually associated with" and lives in `interpretation.ts`

## External Dependencies

### Hybrid Dependency Model

**Core Logic (Offline)**:
The Medical Engine (`useDmdLogic`) and Visualizer must run entirely client-side with zero external dependencies. The app must be fully functional even if the user has no internet connection.

**Input Helper (Online - Phase 4)**:
The "Paste Report" feature is the only external dependency.

- **Library**: Vercel AI SDK
- **Implementation**: Next.js Server Actions
- **Constraint**: This feature must be "Fail-Open." If the API fails or the key is missing, the UI must gracefully degrade to the Manual Input form.
