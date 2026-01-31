# diagnosis-display Specification

## Purpose
TBD - created by archiving change add-diagnosis-display. Update Purpose after archive.
## Requirements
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

### Requirement: Break Site Visualization

The visualization SHALL highlight the break site where the deletion junction occurs.

#### Scenario: Break site identification

- **WHEN** a deletion is applied
- **THEN** the junction between the last exon before deletion and first exon after deletion is highlighted

#### Scenario: Neutral break site indicator

- **WHEN** the break site is in-frame (phases match)
- **THEN** a neutral connector is shown (e.g., slate-colored line)
- **AND** no success/positive color semantics are used

- **WHEN** the break site is out-of-frame (phases mismatch)
- **THEN** a neutral connector is shown (same color as match state)
- **AND** no error/warning color semantics are used

#### Scenario: Match/mismatch information

- **WHEN** viewing a break site
- **THEN** the phase compatibility is visually indicated by the exon shapes themselves
- **AND** additional contextual information is provided via the diagnosis explanation
- **AND** the visual presentation does not imply judgment about the outcome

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

### Requirement: Diagnosis Visual Presentation

The diagnosis panel SHALL present all diagnosis outcomes with consistent, neutral visual styling.

#### Scenario: Unified visual styling

- **WHEN** a diagnosis is displayed (either Duchenne or Becker)
- **THEN** the panel uses neutral, clinical color tones (e.g., slate/gray palette)
- **AND** the styling is identical regardless of diagnosis type
- **AND** no colors imply value judgments (no error/success coloring)

#### Scenario: Information-based differentiation

- **WHEN** the diagnosis is Duchenne
- **THEN** the diagnosis name "DUCHENNE" is displayed prominently
- **AND** the frame status shows "Out-of-Frame"
- **AND** the severity text indicates the clinical implications

- **WHEN** the diagnosis is Becker
- **THEN** the diagnosis name "BECKER" is displayed prominently
- **AND** the frame status shows "In-Frame"
- **AND** the severity text indicates the clinical implications

#### Scenario: Visual neutrality principle

- **WHEN** viewing the diagnosis panel
- **THEN** neither outcome appears visually as an "error" or "success"
- **AND** both diagnoses are presented with equal visual weight
- **AND** the presentation is appropriate for sensitive medical information

---

