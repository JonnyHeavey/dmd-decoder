# Design: Diagnosis Details with Educational Explanations

## Context

The DMD Decoder is an educational tool for families who have received genetic test results. The current diagnosis panel shows:

- Diagnosis name (Duchenne or Becker)
- Frame status (In-Frame or Out-of-Frame)
- A technical reason (e.g., "Phases match: exon 44 ends phase 1, exon 48 starts phase 1")

While accurate, this doesn't help families understand what the diagnosis _means_ or why the deletion led to this outcome. This change adds an expandable section with medically accurate, family-friendly explanations.

## Goals

- **Primary**: Provide concise, medically accurate explanations of Duchenne and Becker diagnoses
- **Primary**: Connect the diagnosis to the user's specific deletion, reinforcing the visualization
- **Primary**: Keep explanations accessible to non-medical readers (target: 8th-grade reading level)
- **Secondary**: Don't overwhelm users - information is opt-in via expansion
- **Secondary**: Maintain visual polish and consistency with existing design

## Non-Goals

- Providing comprehensive medical information (we're not replacing medical professionals)
- Providing prognosis or treatment information (outside our scope)
- Supporting multiple languages (future consideration)

---

## Finalized Content

The following content has been researched using NIH, MDA, Parent Project MD, Cleveland Clinic, and Johns Hopkins sources. It is medically accurate while being accessible to families.

### Duchenne Muscular Dystrophy Content

#### Section 1: What is Duchenne?

> **Duchenne muscular dystrophy** is a genetic condition that causes progressive muscle weakness. It occurs when the body cannot produce **dystrophin**, a protein that acts like a shock absorber—protecting muscle cells from damage during everyday movement.

#### Section 2: Why This Deletion Causes Duchenne (Dynamic)

Template for range deletions (e.g., exons 45-50):

> Removing exons {start} to {end} **shifted the reading frame** of the gene. Think of it like deleting letters from a sentence—the remaining words become scrambled, and the cell can no longer read the instructions correctly.

Template for single exon deletion (e.g., exon 51):

> Removing exon {exon} **shifted the reading frame** of the gene. Think of it like deleting letters from a sentence—the remaining words become scrambled, and the cell can no longer read the instructions correctly.

#### Section 3: What This Means for Dystrophin

> Without readable instructions, the body produces **little to no functional dystrophin**. Muscles become more fragile and vulnerable to damage over time.

---

### Becker Muscular Dystrophy Content

#### Section 1: What is Becker?

> **Becker muscular dystrophy** is a genetic condition that causes muscle weakness, though typically milder and slower to progress than Duchenne. The body can still produce **dystrophin**—the protein that protects muscle cells—just in a shortened or altered form.

#### Section 2: Why This Deletion Causes Becker (Dynamic)

Template for range deletions (e.g., exons 45-47):

> Removing exons {start} to {end} kept the **reading frame intact**. Think of it like removing a whole word from a sentence—the sentence is shorter but still makes sense, so the cell can still read the instructions.

Template for single exon deletion:

> Removing exon {exon} kept the **reading frame intact**. Think of it like removing a whole word from a sentence—the sentence is shorter but still makes sense, so the cell can still read the instructions.

#### Section 3: What This Means for Dystrophin

> The body can still produce **some functional dystrophin**, even though it may be shorter or less effective than normal. This typically results in milder symptoms.

---

### Content Summary

| Diagnosis | Total Words | Sentences | Key Concepts                                                             |
| --------- | ----------- | --------- | ------------------------------------------------------------------------ |
| Duchenne  | ~85 words   | 5         | Dystrophin as shock absorber, reading frame shift, no functional protein |
| Becker    | ~85 words   | 5         | Dystrophin still produced, reading frame intact, shortened protein works |

---

## Authoritative External Resources

For users who want more definitive medical information, we will provide links to authoritative sources. These are established, reputable organizations that provide patient-focused educational content.

### Recommended Resources

| Organization                                 | URL                                                                           | Description                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Muscular Dystrophy Association (MDA)**     | `https://www.mda.org/disease/duchenne-muscular-dystrophy`                     | Comprehensive fact sheets, care guidelines, clinical trial finder |
| **Muscular Dystrophy Association (MDA)**     | `https://www.mda.org/disease/becker-muscular-dystrophy`                       | Becker-specific information and resources                         |
| **Parent Project Muscular Dystrophy (PPMD)** | `https://www.parentprojectmd.org/`                                            | Family guides, support programs, Duchenne registry                |
| **NIH GARD (Duchenne)**                      | `https://rarediseases.info.nih.gov/diseases/6291/duchenne-muscular-dystrophy` | Government health information, research updates                   |
| **NIH GARD (Becker)**                        | `https://rarediseases.info.nih.gov/diseases/5856/becker-muscular-dystrophy`   | Government health information for Becker                          |

### Implementation

A "Learn more" link will appear at the bottom of the expanded diagnosis details section:

```tsx
<a
  href={
    isDuchenne
      ? "https://www.mda.org/disease/duchenne-muscular-dystrophy"
      : "https://www.mda.org/disease/becker-muscular-dystrophy"
  }
  target="_blank"
  rel="noopener noreferrer"
  className={cn(
    "inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4",
    isDuchenne
      ? "text-red-700 hover:text-red-800"
      : "text-green-700 hover:text-green-800",
  )}
>
  Learn more at MDA.org
  <ExternalLink className="h-3 w-3" />
</a>
```

**Design Rationale:**

- MDA chosen as primary link (established, patient-focused, comprehensive)
- Opens in new tab to preserve user's place in visualization
- Clear external link indicator icon
- Color matches panel theming

---

## Visualization Explanation Panel ("What is this?")

A separate collapsible panel near the visualization that explains what the user is seeing.

### Purpose

While the diagnosis panel explains the _outcome_, this panel explains the _visualization itself_:

- What the colored boxes (exons) represent
- What happens when exons are deleted
- What the break site indicator means
- How to interpret the animation

### Finalized Content

#### Title: "What am I looking at?"

> This visualization shows the **DMD gene**, which contains the instructions for making a protein called dystrophin. The gene is divided into **79 segments called exons**, shown as the colored boxes above.

> When you enter a deletion range, the visualization shows which exons are removed. The **colored indicators** between exons show whether the remaining exons can still "connect" properly:
>
> - **Green connector** = The reading frame is preserved (typically Becker)
> - **Red gap** = The reading frame is disrupted (typically Duchenne)

> The animation shows how the remaining exons close the gap after a deletion. Whether they "fit together" determines if functional dystrophin can still be made.

### Content Breakdown

| Section               | Words    | Purpose                              |
| --------------------- | -------- | ------------------------------------ |
| Gene introduction     | ~35      | Explain exons as gene segments       |
| Deletion explanation  | ~40      | Connect user action to visualization |
| Animation explanation | ~25      | Explain what closing gap means       |
| **Total**             | **~100** | Concise, scannable                   |

### Component: `VisualizationExplainer`

New component placed within `VisualizerContainer`, positioned below the SVG visualization:

```tsx
// components/visualizer/VisualizationExplainer.tsx

import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { HelpCircle, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function VisualizationExplainer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <HelpCircle className="h-4 w-4" />
          What am I looking at?
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-3 p-4 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm leading-relaxed">
        <div className="space-y-3">
          <p>
            This visualization shows the <strong>DMD gene</strong>, which
            contains the instructions for making a protein called dystrophin.
            The gene is divided into <strong>79 segments called exons</strong>,
            shown as the colored boxes above.
          </p>
          <p>
            When you enter a deletion range, the visualization shows which exons
            are removed. The <strong>colored indicator</strong> at the break
            site shows whether the remaining exons can still connect properly:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>
              <span className="text-green-600 dark:text-green-400 font-medium">
                Green
              </span>{" "}
              = Reading frame preserved (typically Becker)
            </li>
            <li>
              <span className="text-red-600 dark:text-red-400 font-medium">
                Red
              </span>{" "}
              = Reading frame disrupted (typically Duchenne)
            </li>
          </ul>
          <p>
            The animation shows how remaining exons close the gap after a
            deletion. Whether they "fit together" determines if functional
            dystrophin can still be made.
          </p>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
```

### Placement

Within `VisualizerContainer.tsx`, add below the visualization container:

```tsx
<div className={cn("w-full overflow-x-auto p-4 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800")}>
  <SvgRenderer ... />
</div>

{/* NEW: Visualization explainer */}
<div className="mt-2">
  <VisualizationExplainer />
</div>
```

**Design Rationale:**

- Positioned close to what it explains (immediately below visualization)
- Neutral styling (slate colors) to not compete with diagnosis panel
- Uses `HelpCircle` icon to signal "help/info" purpose
- Same Collapsible pattern for consistency

## Decisions

### Decision 1: Component Architecture

Use **shadcn/ui Collapsible** with the following structure:

```tsx
<Collapsible>
  <CollapsibleTrigger asChild>
    <Button variant="ghost" size="sm">
      {/* Trigger content */}
    </Button>
  </CollapsibleTrigger>
  <CollapsibleContent>{/* Explanation content */}</CollapsibleContent>
</Collapsible>
```

**React Best Practices Applied:**

- `rendering-conditional-render`: Use ternary operators, not `&&` for conditional rendering
- `bundle-barrel-imports`: Import Collapsible directly, not through barrel
- `rerender-memo`: Content generation extracted to pure function (no re-computation on toggle)
- Component composition using `asChild` pattern (Radix UI standard)

### Decision 2: Content Module Design

Create `lib/dmd/diagnosis-content.ts` as a pure module with no React dependencies:

```typescript
// Types
export interface DiagnosisDetails {
  overview: string;
  deletionExplanation: string;
  dystrophinOutcome: string;
}

// Pure function - memoizable at call site if needed
export function getDiagnosisDetails(
  diagnosis: "Duchenne" | "Becker",
  deletion: { start: number; end: number },
): DiagnosisDetails;
```

**React Best Practices Applied:**

- `server-serialization`: Keep data minimal and serializable
- `js-early-exit`: Return early for invalid inputs
- Pure function = easy to test, easy to memoize

### Decision 3: Trigger Button Design

Use a **ghost variant Button** with icon and text:

```tsx
<Button
  variant="ghost"
  size="sm"
  className={cn(
    "w-full justify-start gap-2 font-normal",
    isDuchenne
      ? "text-red-700 hover:text-red-800 hover:bg-red-100/50"
      : "text-green-700 hover:text-green-800 hover:bg-green-100/50",
  )}
>
  <ChevronDown
    className={cn(
      "h-4 w-4 transition-transform duration-200",
      isOpen && "rotate-180",
    )}
  />
  What does this mean?
</Button>
```

**Design Rationale:**

- Ghost variant keeps it subtle within the existing panel
- Full width (`w-full`) for easy click target
- Left-aligned (`justify-start`) for natural reading flow
- Color matches parent panel (red/green theming)

### Decision 4: Expanded Content Layout

Structure with subtle visual hierarchy:

```tsx
<CollapsibleContent className="pt-4 mt-4 border-t border-current/10">
  <div className="space-y-3 text-sm leading-relaxed">
    <p>
      <strong>{diagnosisName}?</strong> {content.overview}
    </p>
    <p>
      <strong>Your deletion:</strong> {content.deletionExplanation}
    </p>
    <p>
      <strong>The result:</strong> {content.dystrophinOutcome}
    </p>
  </div>
</CollapsibleContent>
```

**Design Rationale:**

- Border-top separates from main content
- `space-y-3` provides comfortable vertical rhythm
- `text-sm` keeps it secondary to main diagnosis
- `leading-relaxed` improves readability for longer text
- Bold labels (`<strong>`) create scannable structure

### Decision 5: Animation & Accessibility

```tsx
<Collapsible open={isOpen} onOpenChange={setIsOpen}>
```

- **Animation**: Radix Collapsible handles height animation via CSS
- **Reduced motion**: Handled automatically by Radix primitives
- **Keyboard**: Enter/Space toggle (built into Radix)
- **Screen reader**: Automatically announces expanded/collapsed state

**React Best Practices Applied:**

- `rendering-animate-svg-wrapper`: Animation on wrapper, not content children
- No custom animation logic needed - leverage accessible primitives

### Decision 6: State Management

Use **local component state** (useState) rather than external state:

```tsx
const [isOpen, setIsOpen] = useState(false);
```

**Rationale:**

- Expansion state is purely UI-local
- No need to persist or share with other components
- Simplest solution that works
- Resets when diagnosis changes (expected behavior)

---

## React Best Practices & Implementation Structure

This section provides detailed guidance for implementing this feature following React/Next.js best practices consistently used in this codebase.

### File Structure

```
lib/
└── dmd/
    ├── types.ts                    # Existing - add to if needed
    ├── diagnosis-content.ts        # NEW - pure content module
    └── diagnosis-content.test.ts   # NEW - unit tests

components/
├── diagnosis/
│   ├── DiagnosisPanel.tsx          # MODIFY - add collapsible
│   └── __tests__/
│       └── DiagnosisPanel.test.tsx # MODIFY - add tests
├── visualizer/
│   ├── VisualizationExplainer.tsx  # NEW - explainer component
│   ├── VisualizerContainer.tsx     # MODIFY - add explainer
│   └── __tests__/
│       └── VisualizationExplainer.test.tsx  # NEW
└── ui/
    └── collapsible.tsx             # NEW - installed via shadcn
```

### Import Patterns

Follow the codebase's existing import conventions:

```typescript
// ✅ CORRECT: Direct imports from component files (not barrels)
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ✅ CORRECT: Type imports separated
import type { Diagnosis, DiagnosisResult, Deletion } from "@/lib/dmd/types";

// ✅ CORRECT: Named exports for components
export function VisualizationExplainer() { ... }

// ❌ AVOID: Default exports for components
export default function VisualizationExplainer() { ... }

// ❌ AVOID: Barrel imports that bundle everything
import { Button, Card, Input, Label } from "@/components/ui";
```

### Component Patterns

#### Pattern 1: Props Interface with JSDoc

````typescript
/**
 * Expandable panel displaying educational diagnosis explanations.
 *
 * @example
 * ```tsx
 * <DiagnosisDetailsPanel
 *   diagnosis="Duchenne"
 *   deletion={{ start: 45, end: 50 }}
 *   isDuchenne={true}
 * />
 * ```
 */
interface DiagnosisDetailsPanelProps {
  /** The diagnosis type from the DMD engine */
  diagnosis: Diagnosis;
  /** The exon deletion range entered by the user */
  deletion: Deletion;
  /** Pre-computed flag for Duchenne (avoids re-computation) */
  isDuchenne: boolean;
}
````

#### Pattern 2: Component Structure

```tsx
// components/diagnosis/DiagnosisDetailsPanel.tsx

"use client"; // Only if using hooks - this component uses useState

import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ChevronDown, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getDiagnosisDetails,
  getExternalResourceUrl,
} from "@/lib/dmd/diagnosis-content";
import type { Diagnosis, Deletion } from "@/lib/dmd/types";

interface DiagnosisDetailsPanelProps {
  diagnosis: Diagnosis;
  deletion: Deletion;
  isDuchenne: boolean;
}

export function DiagnosisDetailsPanel({
  diagnosis,
  deletion,
  isDuchenne,
}: DiagnosisDetailsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Pure function call - content computed once per render
  const details = getDiagnosisDetails(diagnosis, deletion);
  const externalUrl = getExternalResourceUrl(diagnosis);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      {/* ... */}
    </Collapsible>
  );
}
```

#### Pattern 3: Conditional Rendering (Ternary, not &&)

```tsx
// ✅ CORRECT: Use ternary for conditional rendering
<ChevronDown
  className={cn(
    "h-4 w-4 transition-transform duration-200",
    isOpen ? "rotate-180" : "",
  )}
/>;

// ✅ CORRECT: Ternary for conditional content
{
  isDuchenne ? (
    <p>Duchenne-specific content</p>
  ) : (
    <p>Becker-specific content</p>
  );
}

// ❌ AVOID: && can render 0 or false unexpectedly
{
  isOpen && <ExpandedContent />;
}
```

### Type Safety

#### External Resource URLs

```typescript
// lib/dmd/diagnosis-content.ts

/** URLs to authoritative external medical resources */
export const EXTERNAL_RESOURCES = {
  duchenne: {
    mda: "https://www.mda.org/disease/duchenne-muscular-dystrophy",
    nih: "https://rarediseases.info.nih.gov/diseases/6291/duchenne-muscular-dystrophy",
  },
  becker: {
    mda: "https://www.mda.org/disease/becker-muscular-dystrophy",
    nih: "https://rarediseases.info.nih.gov/diseases/5856/becker-muscular-dystrophy",
  },
} as const;

export function getExternalResourceUrl(diagnosis: Diagnosis): string {
  return diagnosis === "Duchenne"
    ? EXTERNAL_RESOURCES.duchenne.mda
    : EXTERNAL_RESOURCES.becker.mda;
}
```

#### Prop Types from Existing Types

```typescript
// Reuse existing types - don't redeclare
import type { Diagnosis, Deletion, DiagnosisResult } from "@/lib/dmd/types";

// Props derived from existing types
interface DiagnosisPanelProps {
  result: DiagnosisResult; // Use existing type
  deletion: Deletion; // Use existing type
}
```

### Performance Considerations

#### Content Generation (Pure Functions)

```typescript
// ✅ CORRECT: Pure function - no React dependencies, easy to test
export function getDiagnosisDetails(
  diagnosis: Diagnosis,
  deletion: Deletion
): DiagnosisDetails {
  // Single computation based on inputs
  return { ... };
}

// Component calls pure function - React handles memoization if needed
function DiagnosisPanel({ diagnosis, deletion }: Props) {
  const details = getDiagnosisDetails(diagnosis, deletion);
  // ...
}
```

#### When to Use useMemo

```typescript
// For this feature: NOT NEEDED
// - Content generation is O(1) - just string concatenation
// - No expensive computations
// - No derived data from large arrays

// ❌ OVERKILL for this feature:
const details = useMemo(
  () => getDiagnosisDetails(diagnosis, deletion),
  [diagnosis, deletion],
);

// ✅ SIMPLER - just call the pure function:
const details = getDiagnosisDetails(diagnosis, deletion);
```

#### Avoiding Unnecessary Renders

```typescript
// Expansion state is local - changing it only affects this component
const [isOpen, setIsOpen] = useState(false);

// DiagnosisPanel re-renders when:
// 1. Parent passes new props (result, deletion change) - expected
// 2. Local isOpen state changes - expected, only affects this panel

// No React.memo needed - component is already leaf-level
```

### Testing Patterns

#### Unit Tests for Pure Functions

```typescript
// lib/dmd/diagnosis-content.test.ts
import { describe, it, expect } from "vitest";
import {
  getDiagnosisDetails,
  getExternalResourceUrl,
} from "./diagnosis-content";

describe("getDiagnosisDetails", () => {
  it("returns Duchenne content with reading frame shift explanation", () => {
    const details = getDiagnosisDetails("Duchenne", { start: 45, end: 50 });

    expect(details.overview).toContain("Duchenne");
    expect(details.deletionExplanation).toContain("exons 45 to 50");
    expect(details.deletionExplanation).toContain("shifted the reading frame");
  });

  it("returns Becker content with reading frame intact explanation", () => {
    const details = getDiagnosisDetails("Becker", { start: 45, end: 47 });

    expect(details.overview).toContain("Becker");
    expect(details.deletionExplanation).toContain("exons 45 to 47");
    expect(details.deletionExplanation).toContain("reading frame intact");
  });

  it("uses singular 'exon' for single deletions", () => {
    const details = getDiagnosisDetails("Duchenne", { start: 51, end: 51 });

    expect(details.deletionExplanation).toContain("exon 51");
    expect(details.deletionExplanation).not.toContain("exons");
  });
});

describe("getExternalResourceUrl", () => {
  it("returns MDA Duchenne URL for Duchenne diagnosis", () => {
    expect(getExternalResourceUrl("Duchenne")).toBe(
      "https://www.mda.org/disease/duchenne-muscular-dystrophy",
    );
  });

  it("returns MDA Becker URL for Becker diagnosis", () => {
    expect(getExternalResourceUrl("Becker")).toBe(
      "https://www.mda.org/disease/becker-muscular-dystrophy",
    );
  });
});
```

#### Component Tests with React Testing Library

```typescript
// components/diagnosis/__tests__/DiagnosisPanel.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { DiagnosisPanel } from "../DiagnosisPanel";

describe("DiagnosisPanel with expandable details", () => {
  const duchenneResult = {
    diagnosis: "Duchenne" as const,
    frameStatus: "Out-of-Frame" as const,
    reason: "Test reason",
  };
  const deletion = { start: 45, end: 50 };

  it("renders 'What does this mean?' toggle button", () => {
    render(<DiagnosisPanel result={duchenneResult} deletion={deletion} />);

    expect(screen.getByRole("button", { name: /what does this mean/i })).toBeInTheDocument();
  });

  it("expands details when toggle is clicked", async () => {
    const user = userEvent.setup();
    render(<DiagnosisPanel result={duchenneResult} deletion={deletion} />);

    // Initially collapsed - content not visible
    expect(screen.queryByText(/dystrophin/i)).not.toBeVisible();

    // Click toggle
    await user.click(screen.getByRole("button", { name: /what does this mean/i }));

    // Now visible
    expect(screen.getByText(/dystrophin/i)).toBeVisible();
  });

  it("shows external MDA link when expanded", async () => {
    const user = userEvent.setup();
    render(<DiagnosisPanel result={duchenneResult} deletion={deletion} />);

    await user.click(screen.getByRole("button", { name: /what does this mean/i }));

    const link = screen.getByRole("link", { name: /learn more/i });
    expect(link).toHaveAttribute("href", "https://www.mda.org/disease/duchenne-muscular-dystrophy");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("collapses details when toggle is clicked again", async () => {
    const user = userEvent.setup();
    render(<DiagnosisPanel result={duchenneResult} deletion={deletion} />);

    const toggle = screen.getByRole("button", { name: /what does this mean/i });

    // Expand
    await user.click(toggle);
    expect(screen.getByText(/dystrophin/i)).toBeVisible();

    // Collapse
    await user.click(toggle);
    expect(screen.queryByText(/dystrophin/i)).not.toBeVisible();
  });
});
```

#### Visualization Explainer Tests

```typescript
// components/visualizer/__tests__/VisualizationExplainer.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { VisualizationExplainer } from "../VisualizationExplainer";

describe("VisualizationExplainer", () => {
  it("renders 'What am I looking at?' toggle", () => {
    render(<VisualizationExplainer />);

    expect(screen.getByRole("button", { name: /what am i looking at/i })).toBeInTheDocument();
  });

  it("is collapsed by default", () => {
    render(<VisualizationExplainer />);

    expect(screen.queryByText(/79 segments called exons/i)).not.toBeVisible();
  });

  it("expands to show visualization explanation", async () => {
    const user = userEvent.setup();
    render(<VisualizationExplainer />);

    await user.click(screen.getByRole("button", { name: /what am i looking at/i }));

    expect(screen.getByText(/DMD gene/i)).toBeVisible();
    expect(screen.getByText(/79 segments called exons/i)).toBeVisible();
    expect(screen.getByText(/reading frame preserved/i)).toBeVisible();
    expect(screen.getByText(/reading frame disrupted/i)).toBeVisible();
  });

  it("supports keyboard navigation", async () => {
    const user = userEvent.setup();
    render(<VisualizationExplainer />);

    const toggle = screen.getByRole("button", { name: /what am i looking at/i });
    toggle.focus();

    // Press Enter to expand
    await user.keyboard("{Enter}");
    expect(screen.getByText(/DMD gene/i)).toBeVisible();

    // Press Space to collapse
    await user.keyboard(" ");
    expect(screen.queryByText(/DMD gene/i)).not.toBeVisible();
  });
});
```

### Accessibility Implementation

```tsx
// Collapsible accessibility is handled by Radix primitives, but ensure:

// 1. Trigger has descriptive text (not just icon)
<CollapsibleTrigger asChild>
  <Button>
    <ChevronDown className="h-4 w-4" aria-hidden="true" />
    What does this mean?  {/* Screen reader will read this */}
  </Button>
</CollapsibleTrigger>

// 2. External links have clear indication
<a
  href={externalUrl}
  target="_blank"
  rel="noopener noreferrer"
  aria-label={`Learn more about ${diagnosis} at MDA.org (opens in new tab)`}
>
  Learn more at MDA.org
  <ExternalLink className="h-3 w-3" aria-hidden="true" />
</a>

// 3. Icons are decorative (aria-hidden)
<HelpCircle className="h-4 w-4" aria-hidden="true" />
```

---

## Implementation Details

### File: `lib/dmd/diagnosis-content.ts`

```typescript
import { Diagnosis } from "./types";

export interface DiagnosisDetails {
  conditionName: string;
  overview: string;
  deletionExplanation: string;
  dystrophinOutcome: string;
}

const DUCHENNE_OVERVIEW =
  "Duchenne muscular dystrophy is a genetic condition that causes progressive muscle weakness. " +
  "It occurs when the body cannot produce dystrophin, a protein that acts like a shock absorber—" +
  "protecting muscle cells from damage during everyday movement.";

const DUCHENNE_OUTCOME =
  "Without readable instructions, the body produces little to no functional dystrophin. " +
  "Muscles become more fragile and vulnerable to damage over time.";

const BECKER_OVERVIEW =
  "Becker muscular dystrophy is a genetic condition that causes muscle weakness, though typically " +
  "milder and slower to progress than Duchenne. The body can still produce dystrophin—the protein " +
  "that protects muscle cells—just in a shortened or altered form.";

const BECKER_OUTCOME =
  "The body can still produce some functional dystrophin, even though it may be shorter or less " +
  "effective than normal. This typically results in milder symptoms.";

function formatDeletionRange(start: number, end: number): string {
  if (start === end) {
    return `exon ${start}`;
  }
  return `exons ${start} to ${end}`;
}

function getDeletionExplanation(
  diagnosis: Diagnosis,
  start: number,
  end: number,
): string {
  const range = formatDeletionRange(start, end);

  if (diagnosis === "Duchenne") {
    return (
      `Removing ${range} shifted the reading frame of the gene. ` +
      "Think of it like deleting letters from a sentence—the remaining words become scrambled, " +
      "and the cell can no longer read the instructions correctly."
    );
  }

  return (
    `Removing ${range} kept the reading frame intact. ` +
    "Think of it like removing a whole word from a sentence—the sentence is shorter but still " +
    "makes sense, so the cell can still read the instructions."
  );
}

export function getDiagnosisDetails(
  diagnosis: Diagnosis,
  deletion: { start: number; end: number },
): DiagnosisDetails {
  const isDuchenne = diagnosis === "Duchenne";

  return {
    conditionName: isDuchenne
      ? "Duchenne muscular dystrophy"
      : "Becker muscular dystrophy",
    overview: isDuchenne ? DUCHENNE_OVERVIEW : BECKER_OVERVIEW,
    deletionExplanation: getDeletionExplanation(
      diagnosis,
      deletion.start,
      deletion.end,
    ),
    dystrophinOutcome: isDuchenne ? DUCHENNE_OUTCOME : BECKER_OUTCOME,
  };
}
```

### Component Updates: `DiagnosisPanel.tsx`

Key additions (not full file):

```tsx
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { getDiagnosisDetails } from "@/lib/dmd/diagnosis-content";

// Inside component:
const [isDetailsOpen, setIsDetailsOpen] = useState(false);
const details = getDiagnosisDetails(result.diagnosis, deletion);

// After existing content, before closing div:
<Collapsible open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
  <CollapsibleTrigger asChild>
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "w-full justify-start gap-2 font-normal mt-4",
        isDuchenne
          ? "text-red-700 hover:text-red-800 hover:bg-red-100/50"
          : "text-green-700 hover:text-green-800 hover:bg-green-100/50",
      )}
    >
      <ChevronDown
        className={cn(
          "h-4 w-4 shrink-0 transition-transform duration-200",
          isDetailsOpen && "rotate-180",
        )}
      />
      What does this mean?
    </Button>
  </CollapsibleTrigger>
  <CollapsibleContent className="pt-4 mt-2 border-t border-current/10">
    <div className="space-y-3 text-sm leading-relaxed opacity-90">
      <p>{details.overview}</p>
      <p>
        <strong>Your deletion:</strong> {details.deletionExplanation}
      </p>
      <p>
        <strong>The result:</strong> {details.dystrophinOutcome}
      </p>
    </div>
  </CollapsibleContent>
</Collapsible>;
```

---

## Risks / Trade-offs

| Risk                                             | Mitigation                                                                              |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Medical inaccuracy                               | Content sourced from NIH, MDA, Parent Project MD; reviewed for accuracy                 |
| Content too simplistic for medical professionals | Target audience is families, not clinicians; technical details in existing reason field |
| Expansion state lost on re-render                | Acceptable - fresh diagnosis = fresh state                                              |
| Collapsible not installed                        | Task 1.1 installs it before implementation                                              |

---

## Open Questions

1. Should we add an info icon next to "What does this mean?" for additional visual affordance?
2. Should we track when users expand details (analytics for future improvements)?
