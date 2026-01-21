## 1. Data Foundation

- [x] 1.1 Create `lib/dmd/types.ts` with TypeScript definitions (ExonNode, Phase, Deletion, DiagnosisResult)
- [x] 1.2 Create `lib/dmd/exon-data.ts` with the verified DMD_EXON_LENGTHS array (79 values, Transcript NM_004006)

## 2. Core Algorithm

- [x] 2.1 Implement `generateGeneMap()` function to compute ExonNode[] with start/end phases for all 79 exons
- [x] 2.2 Implement anchor point validation (Exon 44 end=1, Exon 50 end=2) that halts on failure
- [x] 2.3 Implement boundary logic: Deletions including Exon 1 or 79 must return Duchenne
- [x] 2.4 Implement strict input validation: Reject `start > end` or out-of-bounds (1-79)
- [x] 2.5 Implement `analyzeFrame()` function to determine if a deletion is in-frame or out-of-frame
- [x] 2.6 Implement `getDiagnosis()` function to return Duchenne/Becker classification

## 3. Validation Tests (WRITE BEFORE VISUALIZATION CODE)

- [x] 3.1 Write Vitest tests for anchor point validation:
  - Exon 44 end phase === 1
  - Exon 50 end phase === 2
- [x] 3.2 Write tests for medical truth validation cases:
  - Del 45-50 → Duchenne (Out-of-Frame) - Classic Duchenne
  - Del 45-47 → Becker (In-Frame) - Classic Becker
  - Del 51 → Duchenne (Out-of-Frame) - Exon Skip Target
  - Del 45-51 → Becker (In-Frame) - Exon Skipping Therapy
- [x] 3.3 Run tests and verify all pass before proceeding

## 4. React Hook

- [x] 4.1 Create `lib/dmd/use-dmd-logic.ts` hook that exposes:
  - `exons`: Full exon array with calculated phases
  - `deletedExons`: Set of exon numbers to delete
  - `setDeletion(start, end)`: Function to set deletion range
  - `clearDeletion()`: Function to reset
  - `result`: DiagnosisResult with frame status and diagnosis

## 5. Verification

- [x] 5.1 Verify all tests pass (`npm run test`)
- [x] 5.2 Verify build passes (`npm run build`)
- [x] 5.3 Verify lint passes (`npm run lint`)
