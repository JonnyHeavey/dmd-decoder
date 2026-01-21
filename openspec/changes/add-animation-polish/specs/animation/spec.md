# animation Specification

## Purpose

Defines requirements for animations in the exon visualizer, enhancing user experience and comprehension.

## ADDED Requirements

### Requirement: Layout Animation

The visualization SHALL animate exon positions when deletions are applied or cleared.

#### Scenario: Deletion collapse

- **WHEN** exons are marked as deleted
- **THEN** the remaining exons animate to close the gap
- **AND** the animation uses spring physics for a natural feel

#### Scenario: Clear restoration

- **WHEN** the deletion is cleared
- **THEN** exons animate back to their original positions

---

### Requirement: Deletion Exit Animation

Deleted exons SHALL animate out before the layout collapse.

#### Scenario: Fade out

- **WHEN** exons are marked as deleted
- **THEN** deleted exons fade out (opacity reduces)
- **AND** deleted exons slightly shrink (scale reduces)
- **AND** this animation completes before the layout collapse begins

---

### Requirement: Diagnosis Panel Animation

The diagnosis panel SHALL animate when appearing or disappearing.

#### Scenario: Panel entrance

- **WHEN** a diagnosis result is calculated
- **THEN** the panel fades in
- **AND** the panel slides from above

#### Scenario: Panel exit

- **WHEN** the deletion is cleared
- **THEN** the panel animates out smoothly

---

### Requirement: Break Site Attention

The break site indicator SHALL animate to draw user attention.

#### Scenario: Pulse animation

- **WHEN** the break site appears
- **THEN** the indicator pulses (scales up and down) 2-3 times
- **AND** the pulse is noticeable but not distracting

---

### Requirement: Auto-Scroll

The visualization SHALL auto-scroll to show the deletion site.

#### Scenario: Scroll to break site

- **WHEN** a deletion is applied
- **THEN** the viewport smoothly scrolls to center the break site
- **AND** the scroll uses smooth behavior (not instant jump)

---

### Requirement: Reduced Motion Preference

The system SHALL respect user motion preferences.

#### Scenario: Reduced motion enabled

- **WHEN** the user has "prefers-reduced-motion" enabled
- **THEN** animations are disabled or minimized
- **AND** functional behavior remains unchanged

---

### Requirement: Animation Performance

Animations SHALL maintain smooth performance.

#### Scenario: 60fps target

- **WHEN** animations are running
- **THEN** frame rate should remain at or near 60fps
- **AND** no visible jank or stuttering occurs
