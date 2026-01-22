# exon-visualizer Specification

## Purpose

Defines requirements for the visual rendering of DMD gene exons, enabling users to see the structure of the gene.
## Requirements
### Requirement: Exon Display

The system SHALL render all 79 exons of the DMD gene as visual elements in a horizontal arrangement.

#### Scenario: All exons visible

- **WHEN** the visualizer loads
- **THEN** 79 exon elements are rendered
- **AND** each exon displays its number (1-79)

#### Scenario: Exons are scrollable

- **WHEN** the viewport is narrower than the total exon width
- **THEN** the user can horizontally scroll to view all exons

---

### Requirement: Exon Visual Representation

Each exon SHALL be rendered as a distinct visual element with readable identification **and phase indicators**.

#### Scenario: Exon appearance

- **WHEN** an exon is rendered
- **THEN** it appears as a rectangle with **shaped edges indicating phases**
- **AND** the exon number is centered and legible

#### Scenario: Phase shapes

- **WHEN** an exon with end Phase 0 is rendered
- **THEN** the right edge is flat (vertical line)

- **WHEN** an exon with end Phase 1 is rendered
- **THEN** the right edge is pointed (chevron out)

- **WHEN** an exon with end Phase 2 is rendered
- **THEN** the right edge is notched (chevron in)

---

### Requirement: Renderer Architecture

The visualization SHALL follow the Renderer Pattern, separating logic from presentation.

#### Scenario: Component separation

- **WHEN** the visualizer is implemented
- **THEN** a Container component manages state and data
- **AND** a Renderer component handles only presentation
- **AND** the Renderer has no knowledge of business logic

#### Scenario: Data flow

- **WHEN** the visualizer renders
- **THEN** the Container calls `useDmdLogic` to get exon data
- **AND** passes the `exons` array as props to the Renderer
- **AND** the Renderer receives an array of 79 `ExonNode` objects

#### Scenario: Client component boundary

- **WHEN** the Container component is implemented
- **THEN** it includes the `'use client'` directive
- **AND** no hydration errors occur during render

### Requirement: Phase Visualization

The system SHALL display visual indicators for the start and end phase of each exon.

#### Scenario: Phase indicator display

- **WHEN** an exon is rendered
- **THEN** the left edge shape reflects the exon's start phase
- **AND** the right edge shape reflects the exon's end phase

#### Scenario: Phase color coding

- **WHEN** exons are rendered
- **THEN** each exon is color-coded based on its end phase
- **AND** the three phase colors are visually distinct

#### Scenario: Phase information accessibility

- **WHEN** a user hovers over or focuses an exon
- **THEN** the phase values are displayed as text (e.g., tooltip)

