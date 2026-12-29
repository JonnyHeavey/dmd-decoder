# dmd-engine Specification

## Purpose

Pure, UI-independent logic that works out what a deletion of whole exons does to the DMD
reading frame and to the dystrophin protein. Lives in `src/lib/dmd/`.

## Requirements

### Requirement: Reference Data

The system SHALL derive all exon boundaries and sequence from NCBI RefSeq NM_004006.3
(Dp427m) using a generator script, and SHALL NOT contain hand-typed exon lengths.

#### Scenario: Reference data is generated and checked

- **WHEN** `npm run generate:reference` runs
- **THEN** it writes exon coding ranges, the coding sequence and the 3' UTR to `reference.generated.ts`
- **AND** it fails if the record does not contain 79 contiguous exons and an 11,058-nucleotide coding sequence starting with ATG and ending with a stop codon

#### Scenario: Exon lookup

- **WHEN** requesting exon N (1-79)
- **THEN** the system returns its coding range in c. coordinates, coding length and phases

---

### Requirement: Phase Calculation

The system SHALL derive each exon's phases from its position in the coding sequence:
start phase = (first coding nucleotide - 1) mod 3, end phase = last coding nucleotide mod 3.
Only the coding part of exon 1 (31 nucleotides from the ATG) and of exon 79 counts.

#### Scenario: Known phases

- **WHEN** phases are calculated
- **THEN** exon 1 starts at phase 0 and ends at phase 1
- **AND** exon 44 ends at phase 0 (c.6438)
- **AND** exon 50 ends at phase 1 (c.7309)
- **AND** every exon's start phase equals the previous exon's end phase

---

### Requirement: Frame Outcome

The system SHALL classify a deletion of exons `start`-`end` as:

- `in-frame` when the exon before it ends at the same phase the exon after it starts at
- `out-of-frame` otherwise
- `start-removed`, `end-removed` or `all-removed` when exon 1 and/or exon 79 is deleted, in which case no frame prediction is made

#### Scenario: Medical truth cases

- **WHEN** analysing deletions 45-50, 48-50, 44, 45, 51, 52, 53 and 3-7
- **THEN** each is `out-of-frame`
- **WHEN** analysing deletions 45-47, 45-48, 45-55 and 48
- **THEN** each is `in-frame`

#### Scenario: Agreement with the multiple-of-three rule

- **WHEN** any deletion with exons on both sides is analysed
- **THEN** it is `in-frame` exactly when the number of coding nucleotides removed is a multiple of three

#### Scenario: Invalid input

- **WHEN** start or end is not an integer in 1-79, or start is greater than end
- **THEN** an `InvalidDeletionError` with a user-facing message is thrown

---

### Requirement: Protein Effect

The system SHALL determine the protein consequence by translating the spliced sequence
rather than inferring it from the frame outcome.

#### Scenario: In-frame deletion

- **WHEN** an in-frame deletion is analysed
- **THEN** the effect is `shortened`, reporting the resulting length, the number and positions of missing amino acids, and whether the amino acid at the join changed

#### Scenario: Out-of-frame deletion

- **WHEN** an out-of-frame deletion is analysed
- **THEN** the effect is `truncated`, reporting how many amino acids are normal, how many are misread, and where the stop codon falls
- **AND** translation continues into the 3' UTR if the shifted frame passes the normal stop codon

#### Scenario: In-frame deletion that creates a stop codon

- **WHEN** an in-frame deletion's hybrid codon at the join is a stop codon (2-19, 2-58, 2-77, 51-58, 51-77, 65-77, 67-77)
- **THEN** the frame outcome is `in-frame` and the protein effect is `truncated`

---

### Requirement: Junction Reading

The system SHALL expose the actual codons either side of the join, each nucleotide tagged
with its exon and c. position, for both the normal reading of the downstream exon and the
spliced message, together with the distance to the first stop codon.

#### Scenario: Deletion 45-50

- **WHEN** the junction for deletion 45-50 is read
- **THEN** the spliced message shows exon 44's last codons followed by exon 51 read in a shifted frame
- **AND** a stop codon is reached 8 codons after the join

---

### Requirement: Interpretation Wording

The system SHALL describe outcomes as what is "usually associated with" a condition and
SHALL NOT state a diagnosis.

#### Scenario: Typical associations

- **WHEN** a deletion is out-of-frame
- **THEN** the text says such deletions are usually associated with Duchenne muscular dystrophy
- **WHEN** a deletion is in-frame and the protein is shortened
- **THEN** the text says such deletions are usually associated with Becker muscular dystrophy
- **AND** adds a caution if the missing section reaches the ends of the protein

#### Scenario: No prediction

- **WHEN** a deletion includes exon 1 or exon 79 (but not the whole gene)
- **THEN** the text says the reading-frame rule does not apply and names no condition
- **WHEN** an in-frame deletion's join spells a stop codon
- **THEN** the text states that fact, names no condition, and says a specialist has to assess it

#### Scenario: Caveat accompanies every result

- **WHEN** any result is shown
- **THEN** a statement that the rule is a rule of thumb and not a diagnosis appears directly beneath it
