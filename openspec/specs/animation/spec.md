# animation Specification

## Purpose
TBD - created by archiving change add-animation-polish. Update Purpose after archive.
## Requirements
### Requirement: Layout Animation

The visualization SHALL animate exon positions when deletions are applied or cleared, with timing slow enough for users to follow the educational narrative.

#### Scenario: Deletion collapse

- **WHEN** exons are marked as deleted
- **THEN** the remaining exons animate to close the gap
- **AND** the animation uses soft spring physics for graceful, observable movement
- **AND** the collapse animation takes approximately 2-3 seconds to complete

#### Scenario: Clear restoration

- **WHEN** the deletion is cleared
- **THEN** exons animate back to their original positions
- **AND** the restoration animation takes approximately 2-3 seconds to complete

---

### Requirement: Deletion Exit Animation

Deleted exons SHALL animate out with sufficient duration for users to observe which exons are being removed.

#### Scenario: Fade out

- **WHEN** exons are marked as deleted
- **THEN** deleted exons fade out (opacity reduces) over 1.5-2 seconds
- **AND** deleted exons slightly shrink (scale reduces)
- **AND** this animation completes before the layout collapse begins
- **AND** when multiple exons are deleted, they exit with a staggered timing (approximately 100ms between each)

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

The break site indicator SHALL animate to draw user attention after the layout collapse is complete.

#### Scenario: Pulse animation

- **WHEN** the break site appears
- **THEN** the indicator fades in after the layout collapse completes
- **AND** the indicator pulses (scales up and down) 2-3 times over approximately 1.5 seconds
- **AND** the pulse is clearly visible and guides user attention to the break site

---

### Requirement: Auto-Scroll

The visualization SHALL auto-scroll to show the deletion site before the animation sequence begins.

#### Scenario: Scroll to break site

- **WHEN** a deletion is applied
- **THEN** the viewport smoothly scrolls to center the deletion area
- **AND** the scroll completes before the deletion animation sequence begins
- **AND** the scroll uses smooth behavior with approximately 0.8-1 second duration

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

### Requirement: Animation Sequence Timing

The deletion animation SHALL follow a defined sequence with appropriate timing for educational comprehension.

#### Scenario: Complete deletion sequence

- **WHEN** a deletion is applied
- **THEN** the animation sequence follows these stages in order:
  1. Auto-scroll to deletion area (0.8-1s)
  2. Deleted exons fade out with stagger (1.5-2s)
  3. Remaining exons collapse to close gap (2-3s)
  4. Break site indicator appears with pulse (1.5-2s)
  5. Diagnosis panel enters (0.5s)
- **AND** the total sequence duration is approximately 5-10 seconds
- **AND** each stage is clearly perceptible to the user

#### Scenario: Animation configuration

- **WHEN** animation timing needs to be adjusted
- **THEN** all animation durations are defined in a centralized configuration
- **AND** the configuration provides consistent timing across all animated components

---

### Requirement: Staggered Deletion Effect

When multiple exons are deleted simultaneously, they SHALL exit with visual staggering.

#### Scenario: Multiple exon deletion

- **WHEN** multiple exons are marked as deleted (e.g., exons 45-50)
- **THEN** each exon begins its exit animation with a slight delay after the previous
- **AND** the stagger creates a "wave" effect across the deleted range
- **AND** the stagger delay is approximately 100ms between exons

---

### Requirement: Replay Animation

The user SHALL be able to replay the deletion animation sequence for educational reinforcement.

#### Scenario: Replay button appearance

- **WHEN** the deletion animation sequence completes
- **THEN** a "Replay Animation" button appears in the visualization area
- **AND** the button is clearly visible but not obtrusive

#### Scenario: Triggering replay

- **WHEN** the user clicks the replay button
- **THEN** the visualization resets to show all 79 exons
- **AND** the full animation sequence plays again with the current deletion range
- **AND** the button is hidden during playback

#### Scenario: Replay completion

- **WHEN** the replay animation completes
- **THEN** the replay button reappears
- **AND** the user can replay again as many times as desired

