# Project Context

## Purpose

**DMD Decoder** translates complex genetic reports of Duchenne and Becker Muscular Dystrophy into clear, accessible visualizations. It helps families understand the specific mechanical difference between severe (Duchenne) and milder (Becker) diagnoses by visualizing the "Reading Frame" logic of the DMD gene—bridging the gap between clinical jargon and patient understanding.

## Tech Stack

- **Framework**: Next.js 16.1.2 (App Router)
- **Language**: TypeScript 5
- **UI Library**: React 19.2.3
- **UI Primitives**: shadcn/ui (built on Radix UI)
- **Styling**: Tailwind CSS 4 (via PostCSS)
- **Typography**: Geist font family (Geist Sans & Geist Mono)
- **Animation**: framer-motion _(Critical Dependency)_
  - Must be used for Layout Animations (`<motion.div layout>`) when exons disappear
  - Use Spring Physics (e.g., `type: "spring", stiffness: 300, damping: 30`) for a "tactile, magnetic" feel
- **Gestures** _(Optional)_: @use-gesture/react (for drag interactions in Story Mode)
- **Linting**: ESLint 9 with Next.js Core Web Vitals and TypeScript configs
- **Package Manager**: npm

### shadcn/ui Rationale

**Why shadcn/ui over traditional component libraries (MUI, AntD, Chakra)?**

| Requirement                   | shadcn/ui Advantage                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Ownership & Customization** | Components are copied into codebase (`components/ui/`), not imported from `node_modules`. Critical for Dual-Mode UI where Clinical and Story modes require radically different aesthetics. |
| **Accessibility (A11y)**      | Built on Radix UI primitives with medical-grade accessibility: screen reader support, keyboard navigation, focus management—strict requirement for health-related tools.                   |
| **Tech Stack Alignment**      | Native Tailwind CSS integration, zero runtime styling overhead, optimal Next.js performance.                                                                                               |
| **No Framework Lock-in**      | Unlike MUI/Chakra themes, we can restyle components for "Medical Blueprint" vs "Toy Train" modes without fighting framework overrides.                                                     |

**Agent Constraints:**

- Initialize via: `npx shadcn@latest init`
- Install components individually: `npx shadcn@latest add <component>`
- Components install to: `components/ui/`
- **Do NOT** introduce conflicting heavy libraries (Material UI, Chakra, AntD)

## Project Conventions

### Code Style

- **TypeScript**: Strict mode enabled
- **Imports**: Use `@/*` path alias for project root imports
- **Components**: Functional components with TypeScript types
- **Formatting**: Follow ESLint Next.js recommended rules
- **Naming**:
  - Files: kebab-case for routes, PascalCase for components
  - Components: PascalCase (e.g., `HomePage`)
  - Functions: camelCase
  - Types/Interfaces: PascalCase

### Architecture Patterns

#### General

- **Routing**: Next.js App Router (`/app` directory)
- **Styling**: Tailwind CSS utility classes
- **Fonts**: next/font for optimized font loading
- **Images**: next/image for optimized image handling
- **Metadata**: Export `metadata` object for SEO

#### Visualizer Architecture (The Renderer Pattern)

To de-risk visual quality and allow for future enhancements (e.g., moving to WebGL/Canvas), the application must strictly separate logic from rendering:

| Layer               | Component             | Responsibility                                                             |
| ------------------- | --------------------- | -------------------------------------------------------------------------- |
| **Logic Layer**     | `useDmdLogic` (Hook)  | Returns pure data arrays. Has no knowledge of the UI.                      |
| **Container Layer** | `VisualizerContainer` | Handles "Active Focus" (auto-scrolling to deletion site) and layout state. |
| **Renderer Layer**  | `SvgRenderer`         | Pure presentation component. Receives data and renders SVG nodes.          |

**Constraint**: Do not mix calculation logic into the renderer.

**Goal**: This separation ensures we can swap `SvgRenderer` for `CanvasRenderer` in the future without rewriting the core application.

### Testing Strategy

- **Framework**: Vitest
- **Unit Tests**: Test pure functions (phase calculations, frame matching logic)
- **Validation Tests**: Must pass against the medical truth test cases
- **Test Location**: Co-locate tests with source files (`*.test.ts`) or in `__tests__` directories

### Git Workflow

- **Commit Convention**: [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat:` New features
  - `fix:` Bug fixes
  - `docs:` Documentation changes
  - `style:` Formatting (no code change)
  - `refactor:` Code restructuring
  - `test:` Adding/updating tests
  - `chore:` Maintenance tasks
- **Branch Naming**: `type/short-description` (e.g., `feat/exon-visualization`)

## Domain Context

### The DMD Gene & Dystrophin Protein

The **DMD gene** encodes the Dystrophin protein. The gene works like a sentence made of 3-letter words (codons) and is split into **79 segments called Exons**.

**The Core Rule**: For the gene to produce functional protein, the exons must link together perfectly to maintain the 3-letter reading rhythm.

### The Logic of "Phasing"

Each exon ends with a specific number of "leftover" nucleotides, called the **Phase** (based on intron boundary class: 0, 1, or 2).

| Phase | Meaning                                        | Clinical Shape            | Child-Friendly Shape |
| ----- | ---------------------------------------------- | ------------------------- | -------------------- |
| **0** | Exon ends with a complete codon (0 leftovers)  | Flat / Vertical Line `\|` | Magnet (flat plates) |
| **1** | Exon ends with 1 nucleotide of the next codon  | Chevron OUT (pointed `>`) | Hook (extends out)   |
| **2** | Exon ends with 2 nucleotides of the next codon | Chevron IN (notched `<`)  | Loop (hole for hook) |

> **Note**: The "Start" of a Phase 1 Exon is the visual inverse (a notch) to receive the previous Phase 1 (point).

### The Connectivity Rule ("The Math")

For two exons to connect successfully (**In-Frame**), the **End Phase** of the first exon must match the **Start Phase** of the second exon.

```typescript
// Pseudocode
if (LeftExon.EndPhase === RightExon.StartPhase) {
  // MATCH → Becker (BMD)
} else {
  // MISMATCH → Duchenne (DMD)
}
```

### Diagnosis Classification

| Result             | Frame Status            | Protein Outcome                                          | Severity |
| ------------------ | ----------------------- | -------------------------------------------------------- | -------- |
| **Duchenne (DMD)** | Out-of-Frame (Mismatch) | Production stops immediately → Non-functional Dystrophin | Severe   |
| **Becker (BMD)**   | In-Frame (Match)        | Production continues → Shorter but functional Dystrophin | Milder   |

### Phase Calculation Algorithm

**Do not guess phases.** They are mathematically derived from Exon Length (number of base pairs).

```typescript
// Formula
Next_Start_Phase = (Current_Start_Phase + Length_of_Current_Exon) % 3

// Starting Point
Exon 1 always starts at Phase 0
```

### Validation Test Cases (Medical Truths)

These immutable medical facts must be used to verify algorithm correctness:

| Deletion      | Expected Diagnosis | Reason                                                                              |
| ------------- | ------------------ | ----------------------------------------------------------------------------------- |
| **Del 45-50** | Duchenne           | Exon 44 ends Phase 1; Exon 51 starts Phase 2 → **Mismatch**                         |
| **Del 45-47** | Becker             | Exon 44 ends Phase 1; Exon 48 starts Phase 1 → **Match**                            |
| **Del 51**    | Duchenne           | Exon 50 ends Phase 2; Exon 52 starts Phase 0 → **Mismatch** (calculate dynamically) |

## Important Constraints

- **Accuracy**: Medical/genetic calculations must be mathematically correct—no guessing
- **Accessibility**: Visualizations must be understandable by non-medical families
- **Offline-First**: No external API dependencies; all logic runs client-side
- **Child-Friendly Mode**: Support simplified visual metaphors for younger audiences

## External Dependencies

### Hybrid Dependency Model

**Core Logic (Offline)**:
The Medical Engine (`useDmdLogic`) and Visualizer must run entirely client-side with zero external dependencies. The app must be fully functional even if the user has no internet connection.

**Input Helper (Online - Phase 4)**:
The "Paste Report" feature is the only external dependency.

- **Library**: Vercel AI SDK
- **Implementation**: Next.js Server Actions
- **Constraint**: This feature must be "Fail-Open." If the API fails or the key is missing, the UI must gracefully degrade to the Manual Input form.
