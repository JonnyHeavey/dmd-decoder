# exon-visualizer Specification

## Purpose

Extends exon visualizer to display phase indicators, making the reading frame logic visible.

## MODIFIED Requirements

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

## ADDED Requirements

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
