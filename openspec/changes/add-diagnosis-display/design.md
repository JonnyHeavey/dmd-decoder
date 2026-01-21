# Design: Diagnosis Display

## UI Layout

```
┌─────────────────────────────────────────────────────────────┐
│  DMD Decoder                                                │
├─────────────────────────────────────────────────────────────┤
│  [Deletion Input Form]                                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  DIAGNOSIS RESULT                                    │   │
│  │                                                      │   │
│  │  ┌────────────────┐                                 │   │
│  │  │   DUCHENNE     │  Out-of-Frame                   │   │
│  │  │    (DMD)       │  Severity: Severe               │   │
│  │  └────────────────┘                                 │   │
│  │                                                      │   │
│  │  Explanation:                                        │   │
│  │  Exon 44 end phase (1) does not match               │   │
│  │  Exon 51 start phase (2)                            │   │
│  │                                                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  [Exon Visualization with highlighted break site]          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Component Structure

```
app/components/
  diagnosis/
    DiagnosisPanel.tsx     # Main diagnosis display
    DiagnosisPanel.css     # Styles
  visualizer/
    SvgRenderer.tsx        # Updated to highlight break site
    BreakSiteIndicator.tsx # Visual marker at deletion junction
```

## DiagnosisPanel Component

### Props

```typescript
interface DiagnosisPanelProps {
  result: DiagnosisResult | null;
  deletion: { start: number; end: number } | null;
}
```

### Conditional Rendering

```typescript
if (!result || !deletion) {
  return null; // No diagnosis to show
}
```

## Visual Design

### Duchenne Styling

```css
.diagnosis-panel--duchenne {
  --diagnosis-bg: #fee2e2; /* Red-100 */
  --diagnosis-border: #ef4444; /* Red-500 */
  --diagnosis-text: #991b1b; /* Red-800 */
  --diagnosis-badge: #dc2626; /* Red-600 */
}
```

### Becker Styling

```css
.diagnosis-panel--becker {
  --diagnosis-bg: #d1fae5; /* Green-100 */
  --diagnosis-border: #10b981; /* Green-500 */
  --diagnosis-text: #065f46; /* Green-800 */
  --diagnosis-badge: #059669; /* Green-600 */
}
```

## Break Site Highlighting

The junction between the last present exon before deletion and first present exon after deletion should be visually emphasized:

### Visual Treatment

```
        Break Site
            ↓
  |44|>  ✕✕✕✕  <|51|
         ⚡
    (mismatch indicator)
```

### Implementation

```typescript
interface BreakSiteIndicatorProps {
  upstreamExon: ExonNode;
  downstreamExon: ExonNode;
  isMatch: boolean;
  x: number; // Position between the two exons
}
```

- If `isMatch === true`: Show green connector/check
- If `isMatch === false`: Show red gap/warning

## Data Flow

```
useDmdLogic.result → VisualizerContainer → DiagnosisPanel
                                         → SvgRenderer (breakSite prop)
```

## Accessibility Considerations

- Use semantic heading for "Diagnosis Result"
- ARIA live region for result updates
- Don't rely on color alone (icons, text labels)
- Consider screen reader announcement: "Diagnosis: Duchenne Muscular Dystrophy, Out of Frame, Severity Severe"
