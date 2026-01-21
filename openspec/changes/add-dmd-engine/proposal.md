# Change: Add DMD Engine (Core Logic)

## Why

The DMD Decoder application needs a foundational logic layer that calculates exon phases and determines reading frame compatibility. This "Medical Engine" is the core of the entire application—it powers all visualizations and diagnostic predictions. Without this, we have no product.

## What Changes

- **NEW**: `useDmdLogic` React hook that encapsulates all DMD gene logic
- **NEW**: Exon data model with 79 exons and their base pair lengths
- **NEW**: Phase calculation algorithm using modulo-3 arithmetic
- **NEW**: Frame matching logic to determine Duchenne vs Becker diagnosis
- **NEW**: TypeScript types for Exon, Deletion, and DiagnosisResult

## Impact

- Affected specs: `dmd-engine` (new capability)
- Affected code:
  - `lib/dmd/` - Core logic module
  - `lib/dmd/use-dmd-logic.ts` - Main hook
  - `lib/dmd/exon-data.ts` - Exon base pair lengths
  - `lib/dmd/types.ts` - TypeScript definitions
  - `lib/dmd/__tests__/` - Validation tests
