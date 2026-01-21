# Tasks: Add Static Exon Display

## Task List

### 1. Initialize shadcn/ui

- [ ] Run `npx shadcn@latest init` in project root
- [ ] Accept defaults or configure for project (TypeScript, Tailwind, App Router)
- [ ] Verify `components/ui/` directory is created
- [ ] Verify `lib/utils.ts` with `cn()` utility is created
- **Validation**: shadcn infrastructure in place, no build errors

### 2. Create visualizer component directory

- [ ] Create `components/visualizer/` directory (parallel to `components/ui/`)
- **Validation**: Directory exists

### 3. Implement SvgRenderer component

- [ ] Create `components/visualizer/SvgRenderer.tsx` with props interface
- [ ] Render SVG container with viewBox
- [ ] Map exons array to Exon components
- **Validation**: Component renders without errors

### 4. Implement Exon component

- [ ] Create `components/visualizer/Exon.tsx` as a pure SVG group
- [ ] Render rectangle with border radius
- [ ] Center exon number text within rectangle
- **Validation**: Single exon renders correctly

### 5. Implement VisualizerContainer

- [ ] Create `components/visualizer/VisualizerContainer.tsx`
- [ ] Add `'use client'` directive at top of file (required for React hooks)
- [ ] Import `useDmdLogic` from `@/lib/dmd/use-dmd-logic`
- [ ] Optionally use `cn()` from `@/lib/utils` for conditional classNames
- [ ] Call `useDmdLogic()` hook and extract `exons`
- [ ] Pass exons data to SvgRenderer
- [ ] Wrap in scrollable container with `overflow-x-auto`
- **Validation**: Container connects logic to renderer, no hydration errors

### 6. Add visualizer styles

- [ ] Define color tokens (CSS variables in globals.css or Tailwind config)
- [ ] Style scroll container using Tailwind utilities
- [ ] Add responsive breakpoints
- [ ] Ensure dark mode support via Tailwind's `dark:` variants
- **Validation**: Styles applied correctly, dark mode works

### 7. Update app/page.tsx

- [ ] Remove default Next.js starter content
- [ ] Import VisualizerContainer from `@/components/visualizer/VisualizerContainer`
- [ ] Add page title (`<h1>`) and basic layout
- [ ] Export `metadata` object with title and description for SEO:
  ```typescript
  export const metadata = {
    title: "DMD Decoder",
    description:
      "Visualize DMD gene exons and understand Duchenne vs Becker diagnoses",
  };
  ```
- **Validation**: Home page shows exon visualization with proper document title

### 8. Implement Unit Tests

- [ ] Create `components/visualizer/__tests__/Exon.test.tsx`
- [ ] Create `components/visualizer/__tests__/SvgRenderer.test.tsx`
- [ ] Create `components/visualizer/__tests__/VisualizerContainer.test.tsx`
- [ ] Run `npm test` (Vitest)
- **Validation**:
  - `Exon` test confirms correct number text rendering
  - `SvgRenderer` test confirms correct number of children
  - `VisualizerContainer` test confirms data flow from mock hook
  - all tests pass

### 9. Local development verification

- [ ] Run `npm run dev` to start development server
- [ ] Open `http://localhost:3000` in browser
- [ ] Verify no console errors or hydration warnings
- **Validation**: App runs without runtime errors

### 10. Visual verification

- [ ] Verify all 79 exons display
- [ ] Verify exon numbers are readable (centered, legible)
- [ ] Test horizontal scroll on narrow viewport (resize browser)
- [ ] Test on dark mode (toggle system preference)
- [ ] Verify SVG has appropriate `aria-label`
- **Validation**: Manual visual inspection passes

## Dependencies

- Task 1 (shadcn init) must complete first
- Task 2 depends on Task 1
- Tasks 3-5 can be developed in parallel after Task 2
- Task 6 (styles) can be developed alongside 3-5
- Task 7 depends on Tasks 3-6
- Task 8 (tests) depends on Tasks 3-5
- Task 9 depends on Task 7
- Task 10 depends on Task 9
