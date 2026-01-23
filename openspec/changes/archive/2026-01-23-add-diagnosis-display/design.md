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

- Background: `bg-red-100` (Red-100)
- Border: `border-red-500` (Red-500)
- Text: `text-red-800` (Red-800)
- Badge: `bg-red-600` (Red-600)

### Becker Styling

- Background: `bg-green-100` (Green-100)
- Border: `border-green-500` (Green-500)
- Text: `text-green-800` (Green-800)
- Badge: `bg-green-600` (Green-600)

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
  // Position calculation must account for the fact that deleted exons
  // are still rendered (greyed out). The indicator should overlap
  // or span the deleted region.
  startX: number; // End of upstream exon
  endX: number; // Start of downstream exon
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
- Consider screen reader announcement: "Diagnosis: Duchenne Muscular Dystrophy, Out of Frame"
- Container must have `role="alert"` or `aria-live="polite"` present in the DOM _before_ content is populated to ensure announcement.

## Test Plan

### Unit Tests

1.  **DiagnosisPanel Component**:
    - **Rendering**: Verify component returns `null` when `result` or `deletion` is null.
    - **Content**: Verify correct text displays for Duchenne vs. Becker inputs (title, frame status, reason).
    - **Styling**: Verify correct Tailwind classes are applied based on diagnosis type.

2.  **BreakSiteIndicator Component**:
    - **Logic**: Verify correct icon/color is rendered based on `isMatch` prop (e.g., Green Check vs. Red Warning).

### Browser Verification

- **Launch & Load**: Use `open_browser` to navigate to `http://localhost:3000`.
- **Scenario 1: Duchenne (Out-of-Frame)**
  - **Action**: Apply deletion 45-50.
  - **Visual Check (Screenshot)**:
    - Verify "Duchenne" diagnosis panel appears.
    - Verify panel is styled Red.
    - Verify Break Site Indicator between Exon 44 and 51 shows a mismatch (Red/Lightning/Warning).
  - **DOM Check**: Verify ARIA live region announces the diagnosis.
- **Scenario 2: Becker (In-Frame)**
  - **Action**: Apply deletion 45-51.
  - **Visual Check (Screenshot)**:
    - Verify "Becker" diagnosis panel appears.
    - Verify panel is styled Green.
    - Verify Break Site Indicator between Exon 44 and 52 shows a match (Green/Check/Link).
- **Scenario 3: Clear**:
  - **Action**: Clear deletion.
  - **Visual Check**: Verify Diagnosis Panel disappears.
