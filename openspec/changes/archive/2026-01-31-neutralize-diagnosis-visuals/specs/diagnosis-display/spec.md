# diagnosis-display Specification Delta

## RENAMED Requirements

- FROM: `### Requirement: Diagnosis Visual Distinction`
- TO: `### Requirement: Diagnosis Visual Presentation`

## MODIFIED Requirements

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
