# dmd-engine Specification

## Purpose
TBD - created by archiving change add-dmd-engine. Update Purpose after archive.
## Requirements
### Requirement: Exon Data Model

The system SHALL maintain a data model representing all 79 exons of the DMD gene (Transcript NM_004006), where each exon has a unique number (1-79) and a verified base pair length.

#### Scenario: Exon data is available

- **WHEN** the application loads
- **THEN** all 79 exons are available with their correct base pair lengths from the verified DMD_EXON_LENGTHS array

#### Scenario: Exon lookup by number

- **WHEN** requesting exon data for a valid exon number (1-79)
- **THEN** the system returns the exon's base pair length and calculated phases

---

### Requirement: Phase Calculation

The system SHALL calculate the start and end phase for each exon using modulo-3 arithmetic, where:

- Exon 1 always starts at Phase 0
- End Phase = (Start Phase + Base Pair Length) % 3
- Next Exon's Start Phase = Previous Exon's End Phase

#### Scenario: First exon phase

- **WHEN** calculating phases for Exon 1
- **THEN** the start phase is 0
- **AND** the end phase is (0 + 104) % 3 = 2

#### Scenario: Subsequent exon phases

- **WHEN** calculating phases for Exon N (where N > 1)
- **THEN** the start phase equals Exon N-1's end phase
- **AND** the end phase is (startPhase + ExonNLength) % 3

---

### Requirement: Anchor Point Validation

The system SHALL verify critical anchor points after generating the gene map. If anchor points fail validation, the system MUST halt and report an error.

#### Scenario: Exon 44 anchor validation

- **WHEN** the gene map is generated
- **THEN** Exon 44's end phase MUST equal 1
- **AND** if it does not, the system halts with an error

#### Scenario: Exon 50 anchor validation

- **WHEN** the gene map is generated
- **THEN** Exon 50's end phase MUST equal 2
- **AND** if it does not, the system halts with an error

---

### Requirement: Boundary Deletion Handling

The system SHALL explicitly handle deletions affecting the gene boundaries (Exon 1 or Exon 79) where standard frame-matching logic applies.

#### Scenario: Exon 1 Deletion

- **WHEN** the deletion range includes Exon 1 (e.g., Del 1-5)
- **THEN** the diagnosis is **Duchenne** (Severe)
- **BECAUSE** the Start Codon is missing, preventing protein production

#### Scenario: Exon 79 Deletion

- **WHEN** the deletion range includes Exon 79 (e.g., Del 70-79)
- **THEN** the diagnosis is **Duchenne** (Severe)
- **BECAUSE** the C-Terminal domain is compromised

---

### Requirement: Input Validation

The system SHALL validate all deletion inputs to ensure they are within the physical bounds of the DMD gene.

#### Scenario: Invalid Range (Start > End)

- **WHEN** the user inputs a start exon greater than the end exon (e.g., Start: 50, End: 40)
- **THEN** the system REJECTS the input (throws error or ignores)

#### Scenario: Out of Bounds (Low)

- **WHEN** the user inputs an exon number < 1
- **THEN** the system REJECTS the input

#### Scenario: Out of Bounds (High)

- **WHEN** the user inputs an exon number > 79
- **THEN** the system REJECTS the input

---

### Requirement: Deletion Range Input

The system SHALL accept a deletion range specified by start and end exon numbers (inclusive).

#### Scenario: Single exon deletion

- **WHEN** the user specifies deletion of Exon 51
- **THEN** only Exon 51 is marked as deleted
- **AND** Exon 50 becomes adjacent to Exon 52

#### Scenario: Multi-exon deletion

- **WHEN** the user specifies deletion of Exons 45-50
- **THEN** Exons 45, 46, 47, 48, 49, and 50 are marked as deleted
- **AND** Exon 44 becomes adjacent to Exon 51

#### Scenario: Clear deletion

- **WHEN** the user clears the deletion
- **THEN** no exons are marked as deleted
- **AND** all exons are treated as present

---

### Requirement: Frame Matching Analysis

The system SHALL determine whether a deletion results in an in-frame or out-of-frame mutation by comparing the end phase of the exon before the deletion with the start phase of the exon after the deletion.

#### Scenario: In-frame deletion (Becker)

- **WHEN** Exons 45-47 are deleted
- **THEN** Exon 44's end phase (Phase 1) matches Exon 48's start phase (Phase 1)
- **AND** the result is "In-Frame"

#### Scenario: Out-of-frame deletion (Duchenne)

- **WHEN** Exons 45-50 are deleted
- **THEN** Exon 44's end phase (Phase 1) does NOT match Exon 51's start phase (Phase 2)
- **AND** the result is "Out-of-Frame"

---

### Requirement: Diagnosis Classification

The system SHALL classify the diagnosis based on frame analysis:

- **Duchenne (DMD)**: Out-of-frame deletion → severe
- **Becker (BMD)**: In-frame deletion → milder

#### Scenario: Duchenne diagnosis

- **WHEN** the frame analysis result is "Out-of-Frame"
- **THEN** the diagnosis is "Duchenne Muscular Dystrophy (DMD)"
- **AND** the severity is "Severe"

#### Scenario: Becker diagnosis

- **WHEN** the frame analysis result is "In-Frame"
- **THEN** the diagnosis is "Becker Muscular Dystrophy (BMD)"
- **AND** the severity is "Milder"

#### Scenario: No deletion (Initial State)

- **WHEN** no exons are marked as deleted
- **THEN** the diagnosis result is `null` (or "Normal/Wild Type")
- **AND** the UI displays no diagnosis classification

---

### Requirement: Medical Truth Validation

The system's calculations MUST pass validation against these known medical cases. These tests MUST be written before any visualization code.

#### Scenario: Del 45-50 is Duchenne (Classic Duchenne)

- **WHEN** Exons 45-50 are deleted
- **THEN** the diagnosis is Duchenne (Out-of-Frame)
- **BECAUSE** removing Exons 45-50 shifts the phase by 1; Exon 44 (Phase 1) tries to connect to Exon 51 (which expects Phase 2); 1 ≠ 2

#### Scenario: Del 45-47 is Becker (Classic Becker)

- **WHEN** Exons 45-47 are deleted
- **THEN** the diagnosis is Becker (In-Frame)
- **BECAUSE** removing Exons 45-47 shifts the phase by 3 (which is 0); Exon 44 (Phase 1) connects to Exon 48 (which expects Phase 1); 1 == 1

#### Scenario: Del 51 is Duchenne (Exon Skip Target)

- **WHEN** Exon 51 is deleted
- **THEN** the diagnosis is Duchenne (Out-of-Frame)
- **BECAUSE** deleting Exon 51 (Length 233, shift 2) creates a mismatch between Exon 50 and Exon 52

#### Scenario: Del 45-51 is Becker (Exon Skipping Therapy)

- **WHEN** Exons 45-51 are deleted
- **THEN** the diagnosis is Becker (In-Frame)
- **BECAUSE** a deletion of 45-50 is "fixed" by also removing 51; this is the logic of exon skipping therapy

