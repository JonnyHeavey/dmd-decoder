# deletion-input Specification

## Purpose

Defines requirements for the deletion input controls, allowing users to specify which exons are deleted.

## ADDED Requirements

### Requirement: Deletion Range Input

The system SHALL provide input controls for specifying a deletion range by start and end exon numbers.

#### Scenario: Input fields present

- **WHEN** the visualizer page loads
- **THEN** input fields for start and end exon are visible
- **AND** Apply and Clear buttons are available

#### Scenario: Apply valid deletion

- **WHEN** the user enters start=45, end=50 and clicks Apply
- **THEN** exons 45-50 are marked as deleted in the visualization

#### Scenario: Clear deletion

- **WHEN** the user clicks Clear
- **THEN** all exons return to their normal (non-deleted) state
- **AND** the input fields are reset

---

### Requirement: Input Validation

The system SHALL validate deletion inputs before applying them.

#### Scenario: Empty inputs

- **WHEN** the user clicks Apply with empty fields
- **THEN** an error message is displayed
- **AND** the deletion is not applied

#### Scenario: Out of bounds (low)

- **WHEN** the user enters start=0
- **THEN** an error message "Exon must be between 1 and 79" is displayed

#### Scenario: Out of bounds (high)

- **WHEN** the user enters end=80
- **THEN** an error message "Exon must be between 1 and 79" is displayed

#### Scenario: Invalid range

- **WHEN** the user enters start=50, end=40
- **THEN** an error message "Start exon must be less than or equal to end exon" is displayed

---

### Requirement: Deleted Exon Visualization

Deleted exons SHALL be visually distinct from present exons.

#### Scenario: Deleted exon appearance

- **WHEN** an exon is marked as deleted
- **THEN** it appears faded/dimmed compared to non-deleted exons
- **AND** it remains visible (not removed from display)

#### Scenario: Deleted exon identification

- **WHEN** viewing the visualization with a deletion applied
- **THEN** the user can clearly identify which exons are deleted
