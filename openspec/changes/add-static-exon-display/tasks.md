# Tasks: Add Static Exon Display

## Task List

### 1. Create component directory structure

- [ ] Create `app/components/visualizer/` directory
- **Validation**: Directory exists

### 2. Implement SvgRenderer component

- [ ] Create `SvgRenderer.tsx` with props interface
- [ ] Render SVG container with viewBox
- [ ] Map exons array to Exon components
- **Validation**: Component renders without errors

### 3. Implement Exon component

- [ ] Create `Exon.tsx` as a pure SVG group
- [ ] Render rectangle with border radius
- [ ] Center exon number text within rectangle
- **Validation**: Single exon renders correctly

### 4. Implement VisualizerContainer

- [ ] Create `VisualizerContainer.tsx`
- [ ] Add `'use client'` directive at top of file (required for React hooks)
- [ ] Import `useDmdLogic` from `@/lib/dmd/use-dmd-logic`
- [ ] Call `useDmdLogic()` hook and extract `exons`
- [ ] Pass exons data to SvgRenderer
- [ ] Wrap in scrollable container with `overflow-x-auto`
- **Validation**: Container connects logic to renderer, no hydration errors

### 5. Add visualizer styles

- [ ] Define color tokens (CSS variables or Tailwind config)
- [ ] Style scroll container
- [ ] Add responsive breakpoints
- **Validation**: Styles applied correctly

### 6. Update app/page.tsx

- [ ] Remove default Next.js starter content
- [ ] Import and render VisualizerContainer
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

### 7. Local development verification

- [ ] Run `npm run dev` to start development server
- [ ] Open `http://localhost:3000` in browser
- [ ] Verify no console errors or hydration warnings
- **Validation**: App runs without runtime errors

### 8. Visual verification

- [ ] Verify all 79 exons display
- [ ] Verify exon numbers are readable (centered, legible)
- [ ] Test horizontal scroll on narrow viewport (resize browser)
- [ ] Test on dark mode (toggle system preference)
- [ ] Verify SVG has appropriate `aria-label`
- **Validation**: Manual visual inspection passes

## Dependencies

- Tasks 2-4 can be developed in parallel
- Task 5 (styles) can be developed alongside 2-4
- Task 6 depends on Tasks 2-5
- Task 7 depends on Task 6
- Task 8 depends on Task 7
