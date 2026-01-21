## Context

This is the foundational logic layer for DMD Decoder. The Medical Engine must be 100% accurate—incorrect phase calculations would lead to wrong diagnoses. The design prioritizes:

1. **Correctness**: Algorithm must match medical literature
2. **Testability**: Pure functions with no side effects
3. **Separation**: Logic layer has zero UI dependencies

## Goals / Non-Goals

**Goals:**

- Implement accurate phase calculation using modulo-3 arithmetic
- Support single exon and contiguous multi-exon deletions
- Provide clear Duchenne/Becker diagnosis output
- Pass all medical truth validation cases

**Non-Goals:**

- Duplications (only deletions in v1)
- Non-contiguous deletions
- Point mutations
- Visual rendering (handled by separate Visualizer spec)

## Decisions

### Decision 1: Use Verified Exon Lengths (Transcript NM_004006)

We will embed the exact base pair lengths for all 79 DMD exons. **Do not hallucinate or "find" this data—use the verified array below.**

```typescript
export const DMD_EXON_LENGTHS: readonly number[] = [
  // Exons 1-10 (Critical Fixes Here)
  104, 62, 93, 78, 93, 173, 119, 182, 129, 189,
  // Exons 11-20
  182, 151, 120, 102, 108, 180, 176, 124, 88, 242,
  // Exons 21-30
  181, 146, 213, 114, 156, 171, 183, 135, 150, 162,
  // Exons 31-40
  111, 174, 156, 171, 180, 129, 171, 123, 138, 153,
  // Exons 41-50 (Hotspot Region)
  183, 195, 173, 148, 176, 148, 150, 186, 102, 109,
  // Exons 51-60
  233, 118, 212, 154, 190, 87, 203, 76, 152, 157,
  // Exons 61-70
  95, 232, 125, 137, 181, 148, 137, 148, 140, 108,
  // Exons 71-79
  39, 133, 158, 201, 205, 269, 132, 132, 78,
] as const;
```

**Alternatives considered:**

- Generate random lengths → Rejected (medically inaccurate)
- Fetch from external API → Rejected (violates offline-first constraint)

### Decision 2: Pure Functions over Classes

All logic functions will be pure (no side effects, no `this`). The React hook is a thin wrapper that manages state.

**Rationale:** Easier to test, easier to reuse, aligns with React best practices.

### Decision 3: The Gene Map Algorithm

The exact implementation for transforming lengths into the phase map:

```typescript
type ExonNode = {
  id: number;
  length: number;
  startPhase: 0 | 1 | 2;
  endPhase: 0 | 1 | 2;
};

export function generateGeneMap(lengths: number[]): ExonNode[] {
  const map: ExonNode[] = [];
  let currentPhase = 0; // Exon 1 always starts at 0

  lengths.forEach((length, index) => {
    const startPhase = currentPhase as 0 | 1 | 2;
    // The Core Math: Add length, take Modulo 3
    const endPhase = ((startPhase + length) % 3) as 0 | 1 | 2;

    map.push({
      id: index + 1,
      length,
      startPhase,
      endPhase,
    });

    // The start of the NEXT exon is the end of THIS exon
    currentPhase = endPhase;
  });

  return map;
}
```

### Decision 4: Anchor Point Validation (Halt on Failure)

After generating the gene map, the algorithm MUST verify these anchor points. **If they fail, halt execution—the data is wrong.**

| Anchor            | Expected Value | Validation                   |
| ----------------- | -------------- | ---------------------------- |
| Exon 44 End Phase | **1**          | `geneMap[43].endPhase === 1` |
| Exon 50 End Phase | **2**          | `geneMap[49].endPhase === 2` |

**Intron Phase Reference** (for stability verification):

| Intron    | Phase |
| --------- | ----- |
| Intron 44 | 1     |
| Intron 45 | 2     |
| Intron 46 | 2     |
| Intron 47 | 1     |
| Intron 48 | 1     |
| Intron 49 | 1     |
| Intron 50 | 2     |

### Decision 5: Boundary Deletion Logic

The standard "frame matching" logic (checking `Left.End` vs `Right.Start`) fails at the gene boundaries. We will implement these explicit rules:

| Deletion Includes | Diagnosis    | Reason                                                                                             |
| ----------------- | ------------ | -------------------------------------------------------------------------------------------------- |
| **Exon 1**        | **Duchenne** | Removal of Start Codon (ATG) prevents translation initiation.                                      |
| **Exon 79**       | **Duchenne** | Disruption of the C-terminal domain essential for dystroglycan binding (creates unstable protein). |

### Decision 6: Input Validation

The `useDmdLogic` hook must validate all inputs before processing:

1.  **Range Order**: `start` must be ≤ `end`.
2.  **Bounds**: `1` ≤ `start` and `end` ≤ `79`.
3.  **Integers**: Inputs must be whole numbers.

Invalid inputs must be rejected (throw error or safe no-op), ensuring the core algorithm never receives bad data.

### Decision 7: Linear-Only Deletions

The DMD gene is linear. "Wrapping" deletions (e.g., Del 78-2) are biologically impossible in this context. The engine will strictly enforce `Start ≤ End` (or `Start == End` for single exon deletions). This closes the scope permanently—no circular/wrapping logic will be implemented.

## Risks / Trade-offs

| Risk                                 | Mitigation                                                       |
| ------------------------------------ | ---------------------------------------------------------------- |
| Incorrect exon lengths               | Use verified array above; anchor point validation catches errors |
| Edge case: first/last exon deletions | Explicitly test boundary conditions                              |
| Performance with 79 exons            | Memoize calculations; profile if needed                          |
| Transcript version variations        | Locked to NM_004006; document if alternative transcripts needed  |
