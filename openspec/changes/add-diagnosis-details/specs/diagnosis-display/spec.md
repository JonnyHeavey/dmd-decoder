## ADDED Requirements

### Requirement: Diagnosis Details Expansion

The diagnosis panel SHALL provide an expandable section with educational explanations.

#### Scenario: Details toggle visibility

- **WHEN** a diagnosis is displayed
- **THEN** a "What does this mean?" toggle button is visible below the main diagnosis content
- **AND** the button includes a visual indicator (chevron icon) showing expand/collapse state

#### Scenario: Details collapsed by default

- **WHEN** the diagnosis panel first appears
- **THEN** the details section is collapsed
- **AND** only the toggle button is visible

#### Scenario: Expanding details

- **WHEN** the user clicks the toggle button
- **THEN** the details section expands with smooth animation
- **AND** the chevron icon rotates to indicate expanded state
- **AND** the educational content becomes visible

#### Scenario: Collapsing details

- **WHEN** the user clicks the toggle button while details are expanded
- **THEN** the details section collapses with smooth animation
- **AND** the chevron icon returns to collapsed state

---

### Requirement: Diagnosis Explanation Content

The expanded details SHALL provide medically accurate, family-friendly explanations.

#### Scenario: Duchenne explanation content

- **WHEN** the diagnosis is Duchenne
- **AND** the details section is expanded
- **THEN** the content explains what Duchenne muscular dystrophy is
- **AND** the content explains that dystrophin is a protective protein for muscles
- **AND** the content explains that the deletion disrupted the reading frame
- **AND** the content explains that this prevents functional dystrophin production

#### Scenario: Becker explanation content

- **WHEN** the diagnosis is Becker
- **AND** the details section is expanded
- **THEN** the content explains what Becker muscular dystrophy is
- **AND** the content explains that dystrophin is a protective protein for muscles
- **AND** the content explains that the reading frame remained intact
- **AND** the content explains that shortened dystrophin can still be produced

---

### Requirement: Dynamic Deletion Context

The explanation SHALL reference the user's specific deletion to connect with the visualization.

#### Scenario: Deletion range mentioned

- **WHEN** the details section is expanded
- **THEN** the explanation references the specific exon deletion range (e.g., "Deleting exons 45 to 50...")
- **AND** the explanation connects the deletion to the reading frame outcome

#### Scenario: Single exon deletion

- **WHEN** a single exon is deleted (e.g., exon 51)
- **THEN** the explanation uses singular language ("Deleting exon 51...")

#### Scenario: Multiple exon deletion

- **WHEN** multiple exons are deleted (e.g., exons 45-47)
- **THEN** the explanation uses range language ("Deleting exons 45 to 47...")

---

### Requirement: Details Accessibility

The expandable details SHALL be fully accessible.

#### Scenario: Keyboard navigation

- **WHEN** the toggle button has focus
- **AND** the user presses Enter or Space
- **THEN** the details section toggles between expanded and collapsed

#### Scenario: Screen reader announcement

- **WHEN** the toggle button state changes
- **THEN** screen readers announce the new state (expanded or collapsed)
- **AND** the content is read when expanded

#### Scenario: Reduced motion preference

- **WHEN** the user has "prefers-reduced-motion" enabled
- **THEN** the expansion/collapse animation is disabled
- **AND** the content appears/disappears instantly

---

### Requirement: Details Content Guidelines

The explanation content SHALL follow readability guidelines.

#### Scenario: Content brevity

- **WHEN** the details section is expanded
- **THEN** the total explanation is approximately 100 words or fewer
- **AND** the content is organized into clear sections (overview, deletion explanation, outcome)

#### Scenario: Reading level

- **WHEN** reviewing the explanation content
- **THEN** the language is accessible to readers at approximately 8th-grade reading level
- **AND** medical jargon is avoided or explained in simple terms

---

### Requirement: External Resource Links

The diagnosis details SHALL provide links to authoritative external resources for users seeking more information.

#### Scenario: External link visibility

- **WHEN** the diagnosis details section is expanded
- **THEN** a "Learn more" link to an authoritative resource is visible
- **AND** the link includes an external link icon to indicate it opens a new tab

#### Scenario: Diagnosis-specific resources

- **WHEN** the diagnosis is Duchenne
- **THEN** the external link directs to the MDA Duchenne information page

- **WHEN** the diagnosis is Becker
- **THEN** the external link directs to the MDA Becker information page

#### Scenario: External link behavior

- **WHEN** the user clicks the external link
- **THEN** the linked page opens in a new browser tab
- **AND** the user's place in the application is preserved

---

### Requirement: Visualization Explainer

The visualization area SHALL provide an optional explanation of what the user is seeing.

#### Scenario: Explainer toggle visibility

- **WHEN** the visualization is displayed
- **THEN** a "What am I looking at?" toggle button is visible near the visualization
- **AND** the button includes help and chevron icons

#### Scenario: Explainer collapsed by default

- **WHEN** the page first loads
- **THEN** the visualization explainer is collapsed
- **AND** only the toggle button is visible

#### Scenario: Explainer content

- **WHEN** the user expands the visualization explainer
- **THEN** the content explains that the boxes represent the 79 exons of the DMD gene
- **AND** the content explains what the break site indicator colors mean (green = in-frame, red = out-of-frame)
- **AND** the content explains how to interpret the animation (exons closing the gap)

#### Scenario: Explainer accessibility

- **WHEN** the explainer toggle button has focus
- **AND** the user presses Enter or Space
- **THEN** the explainer section toggles between expanded and collapsed
- **AND** screen readers announce the state change
