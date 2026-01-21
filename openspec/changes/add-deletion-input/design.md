# Design: Deletion Input

## UI Layout

```
┌─────────────────────────────────────────────────────────────┐
│  DMD Decoder                                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Enter Deletion Range                                │   │
│  │                                                      │   │
│  │  Start Exon: [____]   End Exon: [____]   [Apply]    │   │
│  │                                         [Clear]      │   │
│  │                                                      │   │
│  │  ⚠️ Error message appears here if invalid           │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  [Exon Visualization - scrollable]                   │   │
│  │  |1||2||3|...|44||45̶||46̶||47̶|...|79|                 │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Component Structure

```
app/components/
  deletion-input/
    DeletionInput.tsx      # Form with inputs and buttons
    DeletionInput.css      # Styles
  visualizer/
    VisualizerContainer.tsx  # Updated to pass deletedExonIds
    SvgRenderer.tsx          # Updated to style deleted exons
    Exon.tsx                 # Updated with isDeleted styling
```

## DeletionInput Component

### Props

```typescript
interface DeletionInputProps {
  onApply: (start: number, end: number) => void;
  onClear: () => void;
  currentDeletion: { start: number; end: number } | null;
}
```

### State

```typescript
const [startInput, setStartInput] = useState<string>("");
const [endInput, setEndInput] = useState<string>("");
const [error, setError] = useState<string | null>(null);
```

### Validation Rules

1. Both fields required
2. Must be integers
3. Start: 1 ≤ value ≤ 79
4. End: 1 ≤ value ≤ 79
5. Start ≤ End

## Deleted Exon Styling

### Visual Treatment Options

**Option A: Opacity Fade** (Recommended)

```css
.exon--deleted {
  opacity: 0.3;
  filter: grayscale(100%);
}
```

**Option B: Strikethrough Pattern**

```css
.exon--deleted {
  fill: url(#strikethrough-pattern);
}
```

**Option C: Red Tint**

```css
.exon--deleted {
  fill: #ef4444; /* Red-500 */
  opacity: 0.5;
}
```

**Decision**: Use Option A (opacity + grayscale) as it's universally understood as "removed" and doesn't conflict with phase colors.

## Integration with useDmdLogic

The existing hook already provides:

- `setDeletion(start, end)` - sets deletion range
- `clearDeletion()` - clears deletion
- `deletedExons: Set<number>` - set of deleted exon IDs

The VisualizerContainer passes `deletedExons` to SvgRenderer, which passes `isDeleted` to each Exon.

## Test Plan

### Unit Tests

1.  **DeletionInput Component**:
    - **Validation Logic**:
      - Verify valid ranges (e.g., 45-50) call `onApply`.
      - Verify standard invalid ranges (start > end, out of bounds) show error messages and do _not_ call `onApply`.
      - Verify non-integer inputs are handled gracefully.
    - **State Management**: Verify input fields update with user typing.
    - **Reset**: Verify "Clear" button calls `onClear` and resets internal input state.

2.  **Exon Logic (Integration)**:
    - **Props**: Verify passing `isDeleted` true/false correctly updates `Exon` component className or style.
    - **Hook Integration**: Verify `useDmdLogic` updates `deletedExons` set correctly when `setDeletion` is called.

### Browser Verification

- **Launch & Load**: Use `open_browser` to navigate to `http://localhost:3000`.
- **Interaction Flow**:
  - **Input**: Enter "45" in Start and "50" in End. Click "Apply".
  - **Visual Check**:
    - Capture screenshot.
    - Verify Exons 45-50 appear "deleted" (opacity/grayscale).
    - Verify Start/End phase indicators on deleted exons are also dimmed.
  - **Clear**: Click "Clear". Verify all exons return to full opacity.
- **Error Handling**:
  - Enter "50" in Start and "45" in End. Click "Apply".
  - Verify error message appears in DOM (e.g., "Start exon must be less than end exon").
  - Verify visualization does NOT change.
