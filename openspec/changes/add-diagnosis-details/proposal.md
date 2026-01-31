# Change: Add Diagnosis Details with Educational Explanations

## Why

The current diagnosis panel displays only the diagnosis name (Duchenne/Becker), frame status, and a brief technical reason. For an educational tool designed to help families understand genetic reports, this misses a critical opportunity to explain:

1. **What the diagnosis means** in accessible, non-medical language
2. **How the deletion relates to the outcome** - connecting the visualization to the diagnosis
3. **What dystrophin does** and why its absence/dysfunction matters
4. **What the visualization shows** - helping users understand what they're looking at

Families receiving a DMD or BMD diagnosis need context, not just labels. By providing concise, medically accurate explanations on-demand, we empower users to understand their loved one's condition.

## What Changes

- **Add expandable "What does this mean?" section** (Diagnosis Panel): A collapsible panel below the diagnosis that expands to show:
  - A brief, family-friendly explanation of the diagnosis (Duchenne or Becker)
  - How the specific deletion caused this outcome (linking to the reading frame concept)
  - What this means for dystrophin protein production
  - Link to authoritative external resources (MDA.org) for users wanting more information
- **Add expandable "What am I looking at?" section** (Visualization): A separate collapsible panel near the visualization that explains:
  - What the exon boxes represent
  - What the break site indicator means (green vs red)
  - How to interpret the animation
- **Dynamic deletion explanation**: Generate a personalized explanation that references the user's specific deletion range
- **Authoritative external links**: Direct users to MDA, Parent Project MD, and NIH GARD for comprehensive medical information
- **Collapsible by default**: Don't overwhelm users - they opt-in to more information

## Impact

- **Affected specs**: `diagnosis-display`
- **Affected code**:
  - `components/diagnosis/DiagnosisPanel.tsx` (add expandable details section with external link)
  - `components/visualizer/VisualizationExplainer.tsx` (new component)
  - `components/visualizer/VisualizerContainer.tsx` (add explainer component)
  - `lib/dmd/diagnosis-content.ts` (new file with explanation content and resource URLs)
  - Add shadcn/ui Collapsible component
- **User experience**: Significantly improved educational value without information overload
- **No breaking changes**: Existing diagnosis display unchanged; new features are additive
