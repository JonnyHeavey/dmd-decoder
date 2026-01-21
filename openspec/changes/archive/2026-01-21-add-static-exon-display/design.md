# Design: Static Exon Display

## Architecture

Following the Renderer Pattern from `project.md`:

```
┌─────────────────────────────────────────────────────────────┐
│ Logic Layer: useDmdLogic (existing)                         │
│   └─ Returns: exons[] with id, length, startPhase, endPhase │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ Container Layer: VisualizerContainer (new)                  │
│   └─ Calls useDmdLogic, passes data to renderer             │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│ Renderer Layer: SvgRenderer (new)                           │
│   └─ Pure presentation, receives props, renders SVG         │
└─────────────────────────────────────────────────────────────┘
```

## UI Primitives: shadcn/ui

This project uses **shadcn/ui** (built on Radix UI) for accessible UI primitives. Components are copied into the codebase for full ownership and customization.

### Initialization

Before implementing visualizer components, initialize shadcn/ui:

```bash
npx shadcn@latest init
```

This creates:

- `components/ui/` - shadcn component directory
- `lib/utils.ts` - cn() utility for className merging
- Updates to `tailwind.config.ts` and `globals.css`

### Components for This Phase

No shadcn components are required for the base SVG visualization. However, the infrastructure should be in place for future phases (Input, Tabs, Card, etc.).

## Component Structure

```
app/
  page.tsx                      # Updated to use VisualizerContainer
components/
  ui/                           # shadcn/ui primitives (auto-generated)
    (future: button, input, card, etc.)
  visualizer/
    VisualizerContainer.tsx     # Container component ('use client')
    SvgRenderer.tsx             # Pure SVG renderer
    Exon.tsx                    # Single exon component
lib/
  utils.ts                      # cn() utility from shadcn
  dmd/                          # Existing DMD engine
```

**Note**: shadcn/ui places components in `components/ui/` at project root, not inside `app/`. Custom visualizer components follow the same pattern in `components/visualizer/`.

### Client Component Requirements

`VisualizerContainer.tsx` **must** include the `'use client'` directive at the top of the file because it uses React hooks (`useDmdLogic`).

```typescript
"use client";

import { useDmdLogic } from "@/lib/dmd/use-dmd-logic";
import { SvgRenderer } from "./SvgRenderer";
// ...
```

`SvgRenderer.tsx` and `Exon.tsx` are pure presentation components and do not need the directive (they receive data via props).

## Visual Design

### Exon Dimensions

- **Width**: Fixed 48px per exon (allows all 79 to fit in ~3800px)
- **Height**: 64px
- **Gap**: 2px between exons
- **Border Radius**: 4px

### Color Palette

Using a medical/scientific aesthetic:

```css
--exon-bg: #3b82f6; /* Blue-500 - default exon fill */
--exon-border: #1d4ed8; /* Blue-700 - border */
--exon-text: #ffffff; /* White - exon numbers */
--canvas-bg: #f8fafc; /* Slate-50 - background */
```

### Layout

- Horizontal scroll container with padding
- Exons arranged in a single row
- Exon numbers centered within each rectangle
- Responsive: scrollable on mobile, centered on large screens

## SVG vs DOM Decision

**Choice: SVG**

Rationale:

- Future phases need precise shape control (phase indicators)
- SVG scales cleanly for zoom/accessibility
- Easier to animate with Framer Motion
- Path to Canvas renderer if needed later

### Responsive SVG Implementation

The SVG should use a fixed `viewBox` with responsive container sizing:

```tsx
// Constants
const EXON_WIDTH = 48;
const EXON_HEIGHT = 64;
const EXON_GAP = 2;
const TOTAL_EXONS = 79;
const TOTAL_WIDTH = TOTAL_EXONS * EXON_WIDTH + (TOTAL_EXONS - 1) * EXON_GAP;

// SVG with fixed viewBox, container handles scroll
<div className="overflow-x-auto">
  <svg
    viewBox={`0 0 ${TOTAL_WIDTH} ${EXON_HEIGHT}`}
    width={TOTAL_WIDTH}
    height={EXON_HEIGHT}
    aria-label="DMD gene exon visualization"
  >
    {/* Exon elements */}
  </svg>
</div>;
```

## API Design

### Import Paths

All types should be imported from the DMD engine using the project's path alias:

```typescript
import type { ExonNode } from "@/lib/dmd/types";
```

### SvgRenderer Props

```typescript
import type { ExonNode } from "@/lib/dmd/types";

interface SvgRendererProps {
  exons: ExonNode[]; // From useDmdLogic
  deletedExonIds?: Set<number>; // For Phase 3 (optional now)
  width?: number; // Optional override
  height?: number; // Optional override
}
```

### Exon Props

```typescript
import type { ExonNode } from "@/lib/dmd/types";

interface ExonProps {
  exon: ExonNode;
  x: number; // Calculated position
  isDeleted?: boolean;
}
```

## Accessibility

- SVG must include `aria-label` describing the visualization
- Each exon should have a `<title>` element for screen readers
- Color contrast must meet WCAG AA standards (white text on blue background passes)

## Testing Strategy

All new components must have unit tests using Vitest and React Testing Library.

### 1. `SvgRenderer.test.tsx`

- **Render Check**: Verifies component renders without crashing.
- **Exon Count**: Verifies correct number of `Exon` children are rendered based on props.
- **Snapshot**: Captures SVG structure to prevent regression.
- **Empty State**: Verifies behavior when `exons` array is empty.

### 2. `Exon.test.tsx`

- **Content**: Checks that the correct exon number is displayed.
- **Attributes**: Verifies SVG attributes (x, y, width, height, rx).
- **Styling**: Verifies correct CSS classes/colors are applied (especially for future phase/deleted states).

### 3. `VisualizerContainer.test.tsx`

- **Integration**: Mocks `useDmdLogic` hook to provide controlled test data.
- **Data Flow**: Verifies that data from hook is correctly passed to `SvgRenderer`.
- **Loading State**: (If applicable) verifies generic loading state if data is missing.
