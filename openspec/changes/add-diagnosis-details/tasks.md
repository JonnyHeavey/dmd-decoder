# Tasks: Add Diagnosis Details

## 1. Component Setup

- [ ] 1.1 Install shadcn/ui Collapsible component (`npx shadcn@latest add collapsible`)
- [ ] 1.2 Verify Collapsible component works with existing animation setup

## 2. Diagnosis Content Module

- [ ] 2.1 Create `lib/dmd/diagnosis-content.ts` with content types and interfaces
- [ ] 2.2 Implement static content for Duchenne explanation (overview, dystrophin outcome)
- [ ] 2.3 Implement static content for Becker explanation (overview, dystrophin outcome)
- [ ] 2.4 Implement dynamic template function for deletion explanation (accepts start/end exons)
- [ ] 2.5 Export helper function `getDiagnosisDetails(diagnosis, deletion)` that returns complete content
- [ ] 2.6 Add external resource URL constants (MDA, NIH GARD) for each diagnosis type
- [ ] 2.7 Export helper function `getExternalResourceUrl(diagnosis)` that returns appropriate MDA link

## 3. DiagnosisPanel Updates

- [ ] 3.1 Add Collapsible component below existing diagnosis content
- [ ] 3.2 Create toggle button with "What does this mean?" text and chevron icon
- [ ] 3.3 Implement expanded content section with three-part structure (overview, deletion, outcome)
- [ ] 3.4 Add "Learn more at MDA.org" external link with ExternalLink icon
- [ ] 3.5 Style expanded section to match panel color scheme (red/green variants)
- [ ] 3.6 Add smooth height animation (respecting reduced motion preference)

## 4. Visualization Explainer Component

- [ ] 4.1 Create `components/visualizer/VisualizationExplainer.tsx` component
- [ ] 4.2 Add "What am I looking at?" toggle button with HelpCircle icon
- [ ] 4.3 Implement expanded content explaining exons, break site indicator, and animation
- [ ] 4.4 Style with neutral slate colors to not compete with diagnosis panel
- [ ] 4.5 Add component to `VisualizerContainer.tsx` below the visualization

## 5. Accessibility

- [ ] 5.1 Ensure both Collapsible components have proper ARIA attributes (expanded/collapsed state)
- [ ] 5.2 Verify keyboard navigation works for both panels (Enter/Space to toggle)
- [ ] 5.3 Ensure external link has proper `rel="noopener noreferrer"` and `target="_blank"`
- [ ] 5.4 Test with screen reader to confirm content is announced correctly
- [ ] 5.5 Verify reduced motion preference disables expansion animations

## 6. Testing

- [ ] 6.1 Add unit tests for `getDiagnosisDetails` function with various deletion ranges
- [ ] 6.2 Add unit tests for `getExternalResourceUrl` function
- [ ] 6.3 Add unit tests for single exon vs range deletion text formatting
- [ ] 6.4 Update `DiagnosisPanel.test.tsx` to test collapsible presence and external link
- [ ] 6.5 Add unit tests for `VisualizationExplainer` component
- [ ] 6.6 Add test for toggle interaction (collapsed → expanded) for both panels
- [ ] 6.7 Manual browser verification: verify expand/collapse animation for both panels
- [ ] 6.8 Manual browser verification: verify content displays correctly for both diagnoses
- [ ] 6.9 Manual browser verification: verify external link opens in new tab
- [ ] 6.10 Manual browser verification: verify visualization explainer content is clear

## 7. Content Review

- [ ] 7.1 Review all diagnosis content for medical accuracy against NIH/MDA sources
- [ ] 7.2 Review visualization explainer content for clarity
- [ ] 7.3 Review dynamic templates for grammatical correctness with various ranges
- [ ] 7.4 Verify reading level is appropriate (target: 8th grade)
- [ ] 7.5 Verify all external links are valid and point to correct resources

## 8. Documentation

- [ ] 8.1 Add JSDoc comments to diagnosis content functions
- [ ] 8.2 Add JSDoc comments to VisualizationExplainer component
- [ ] 8.3 Update DiagnosisPanel component JSDoc with details feature
