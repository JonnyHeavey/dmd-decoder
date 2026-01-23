# diagnosis-display Specification

## Purpose

Defines requirements for displaying the diagnosis result to users after a deletion is specified.

## ADDED Requirements

### Requirement: Diagnosis Result Display

The system SHALL display the diagnosis result after a deletion is applied.

#### Scenario: Diagnosis panel visibility

- **WHEN** no deletion is specified
- **THEN** no diagnosis panel is displayed

- **WHEN** a valid deletion is specified
- **THEN** the diagnosis panel is displayed with the result

#### Scenario: Diagnosis content

- **WHEN** a diagnosis is displayed
- **THEN** the diagnosis name is shown (Duchenne or Becker)
- **AND** the frame status is shown (In-Frame or Out-of-Frame)
- **AND** the severity is shown (Severe or Milder)
- **AND** an explanation of the result is provided

---

### Requirement: Diagnosis Visual Distinction

The diagnosis panel SHALL use visual styling to distinguish between Duchenne and Becker outcomes.

#### Scenario: Duchenne styling

- **WHEN** the diagnosis is Duchenne
- **THEN** the panel uses red/warning color tones
- **AND** severity is emphasized as "Severe"

#### Scenario: Becker styling

- **WHEN** the diagnosis is Becker
- **THEN** the panel uses green/positive color tones
- **AND** severity is indicated as "Milder"

---

### Requirement: Break Site Visualization

The visualization SHALL highlight the break site where the deletion junction occurs.

#### Scenario: Break site identification

- **WHEN** a deletion is applied
- **THEN** the junction between the last exon before deletion and first exon after deletion is highlighted

#### Scenario: Match/mismatch indication

- **WHEN** the break site is in-frame (phases match)
- **THEN** a positive indicator (e.g., green connector) is shown

- **WHEN** the break site is out-of-frame (phases mismatch)
- **THEN** a negative indicator (e.g., red gap/warning) is shown

---

### Requirement: Diagnosis Accuracy

The diagnosis display SHALL accurately reflect the DMD Engine calculations.

#### Scenario: Del 45-50 is Duchenne

- **WHEN** deletion 45-50 is entered
- **THEN** diagnosis shows "Duchenne", "Out-of-Frame", "Severe"

#### Scenario: Del 45-47 is Becker

- **WHEN** deletion 45-47 is entered
- **THEN** diagnosis shows "Becker", "In-Frame", "Milder"

#### Scenario: Del 51 is Duchenne

- **WHEN** deletion 51 is entered
- **THEN** diagnosis shows "Duchenne", "Out-of-Frame", "Severe"

#### Scenario: Del 45-51 is Becker

- **WHEN** deletion 45-51 is entered
- **THEN** diagnosis shows "Becker", "In-Frame", "Milder"
