# DMD Decoder Roadmap

This document tracks the planned OpenSpec changes for the DMD Decoder project, their dependencies, and implementation order.

> **Note (2026-12-29):** The app was rebuilt on a new stack and architecture, and the gene
> reference data was regenerated from NCBI after errors were found in the hand-typed exon
> lengths. `openspec/project.md` and `openspec/specs/dmd-engine` describe the current system.
> The other specs (`exon-visualizer`, `deletion-input`, `diagnosis-display`, `animation`) and
> the phase descriptions below predate the rebuild and need syncing. The open change
> `add-diagnosis-details` is largely covered by the new result, limits and sources sections.

## Current Status

| Status         | Meaning                     |
| -------------- | --------------------------- |
| ✅ Completed   | Implemented and archived    |
| 🔄 In Progress | Currently being implemented |
| 📋 Approved    | Ready for implementation    |
| 📝 Proposed    | Awaiting review/approval    |

---

## Completed Changes

### ✅ Phase 0: DMD Engine

- **Change ID**: `add-dmd-engine`
- **Archived**: 2026-01-21
- **Spec**: `openspec/specs/dmd-engine/spec.md`
- **Summary**: Core logic for phase calculations, frame matching, and diagnosis classification

---

## Visualization Roadmap

The following changes build the visualization layer on top of the DMD Engine.

### 📝 Phase 1: Static Exon Display

- **Change ID**: `add-static-exon-display`
- **Location**: `openspec/changes/add-static-exon-display/`
- **Dependencies**: `dmd-engine` ✅
- **Summary**: Foundation - Render all 79 exons as rectangles with exon numbers in a scrollable view. Establishes the Renderer Pattern architecture.

**Key Deliverables:**

- `VisualizerContainer` component
- `SvgRenderer` component
- `Exon` component
- Visual design system (colors, spacing)

---

### 📝 Phase 2: Phase Indicators

- **Change ID**: `add-phase-indicators`
- **Location**: `openspec/changes/add-phase-indicators/`
- **Dependencies**: Phase 1
- **Summary**: Add phase shapes to exon edges (flat `|`, chevron out `>`, notch `<`) with color-coding. Makes the "puzzle piece" logic visible.

**Key Deliverables:**

- `PhaseEdge` component
- Phase-based color scheme
- Hover tooltips with phase values

---

### 📝 Phase 3: Deletion Input

- **Change ID**: `add-deletion-input`
- **Location**: `openspec/changes/add-deletion-input/`
- **Dependencies**: Phase 1 (Phase 2 recommended)
- **Summary**: Add input controls for specifying deletion range and visually mark deleted exons.

**Key Deliverables:**

- `DeletionInput` form component
- Input validation with error messages
- Deleted exon styling (dimmed/faded)

---

### 📝 Phase 4: Diagnosis Display

- **Change ID**: `add-diagnosis-display`
- **Location**: `openspec/changes/add-diagnosis-display/`
- **Dependencies**: Phase 3
- **Summary**: Display diagnosis result (Duchenne/Becker) with frame status, severity, and explanation. Highlight the break site in the visualization.

**Key Deliverables:**

- `DiagnosisPanel` component
- `BreakSiteIndicator` component
- Color-coded outcome styling

---

### 📝 Phase 5: Animation Polish

- **Change ID**: `add-animation-polish`
- **Location**: `openspec/changes/add-animation-polish/`
- **Dependencies**: Phases 1-4
- **Summary**: Add Framer Motion animations for a polished, tactile experience. Includes layout animations, spring physics, and auto-scroll.

**Key Deliverables:**

- Exon collapse animations
- Diagnosis panel entrance animation
- Break site pulse effect
- Auto-scroll to deletion site
- Reduced motion support

---

## Dependency Graph

```
                    ┌──────────────────┐
                    │   dmd-engine     │
                    │   (completed)    │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Phase 1: Static  │
                    │  Exon Display    │
                    └────────┬─────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              │              │
     ┌─────────────────┐     │              │
     │ Phase 2: Phase  │     │              │
     │   Indicators    │     │              │
     └────────┬────────┘     │              │
              │              │              │
              └──────────────┼──────────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Phase 3: Delete  │
                    │     Input        │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Phase 4: Diag    │
                    │    Display       │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Phase 5: Anim    │
                    │    Polish        │
                    └──────────────────┘
```

---

## Future Considerations (Not Yet Scoped)

These are potential future enhancements mentioned in `project.md` but not yet planned:

- **Child-Friendly Mode**: Simplified visual metaphors (Magnets/Hooks/Loops)
- **Story Mode**: Interactive drag gestures for educational walkthrough
- **Paste Report Feature**: LLM-powered extraction from genetic reports (Vercel AI SDK)
- **Click-to-Select**: Tap exons to toggle deletion
- **Drag-to-Select**: Range selection via drag gesture

---

## Commands Reference

```bash
# List all changes
openspec list

# Validate a change
openspec validate <change-id> --strict --no-interactive

# Apply an approved change (starts implementation)
# Use: /openspec-apply <change-id>

# Archive a completed change
# Use: /openspec-archive <change-id>
```

---

_Last updated: 2026-01-21_
