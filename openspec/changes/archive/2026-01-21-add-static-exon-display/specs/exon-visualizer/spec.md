# exon-visualizer Specification

## Purpose

Defines requirements for the visual rendering of DMD gene exons, enabling users to see the structure of the gene.

## ADDED Requirements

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

Each exon SHALL be rendered as a distinct visual element with readable identification.

#### Scenario: Exon appearance

- **WHEN** an exon is rendered
- **THEN** it appears as a rectangle with rounded corners
- **AND** the exon number is centered and legible

#### Scenario: Exon spacing

- **WHEN** multiple exons are rendered
- **THEN** they have consistent spacing between them
- **AND** the spacing is visually distinct (exons do not touch)

#### Scenario: Dark mode support

- **WHEN** the user's system preference is dark mode
- **THEN** the visualizer renders with appropriate dark mode colors
- **AND** exon numbers remain legible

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
