# Tasks: Add Animation Polish

## Task List

### 1. Install and configure Framer Motion

- [x] Verify framer-motion is installed
- [x] Configure `LazyMotion` with `domMax` to optimize bundle size
- [x] Use `m` components instead of `motion` where possible
- [x] Set up LayoutGroup provider if needed
- **Validation**: Imports work, bundle analysis shows efficient loading

### 2. Add exon layout animations

- [x] Wrap Exon components in `m.g` (was motion.g)
- [x] Add `layout` prop for automatic position animations
- [x] Configure spring physics (stiffness: 300, damping: 30)
- **Validation**: Exons animate position when deleted

### 3. Add deleted exon fade animation

- [x] Animate opacity and scale when `isDeleted` changes
- [x] Stagger exit before layout shift
- [x] Ensure smooth transition sequence
- **Validation**: Deleted exons fade out before collapse

### 4. Add diagnosis panel animation

- [x] Wrap DiagnosisPanel in AnimatePresence
- [x] Add entrance animation (fade + slide)
- [x] Add exit animation for when cleared
- **Validation**: Panel animates in/out smoothly

### 5. Add break site pulse animation

- [x] Add scale pulse to BreakSiteIndicator
- [x] Limit to 2-3 pulses (not infinite)
- [x] Ensure visibility after pulse completes
- **Validation**: Break site draws attention on appearance

### 6. Implement auto-scroll

- [x] Add ref to break site element
- [x] Use scrollIntoView on deletion apply
- [x] Use primitive dependencies (start/end) for useEffect
- **Validation**: Viewport centers on deletion site without loops

### 7. Add reduced motion support

- [x] Use useReducedMotion hook
- [x] Disable or minimize animations when preferred
- [x] Test with "Reduce motion" system setting
- **Validation**: Animations disabled respect preference

### 8. Performance testing

- [x] Profile with Chrome DevTools Performance tab
- [x] Check for jank during 79-exon animations
- [x] Validate `will-change: transform` usage on SVG groups
- [x] Optimize if frame drops below 60fps
- **Validation**: Smooth 60fps animations

### 9. Visual polish and timing

- [x] Fine-tune animation durations and delays
- [x] Ensure sequence follows design (Scroll -> Fade/Collapse -> Diagnosis)
- [x] Verify scroll happens BEFORE significant layout changes
- [x] Test various deletion sizes (single, small, large)
- **Validation**: Animations feel polished and intentional

### 10. Automated Testing

- [x] Implement unit tests for motion wrappers
- [x] Implement browser-based check for reduced motion preference
- [x] Verify no console warnings regarding Framer Motion
- **Validation**: Tests pass, clean console

## Dependencies

- Task 1 is independent
- Tasks 2-6 depend on Task 1, can be parallel
- Task 7 should be done early
- Tasks 8-9 depend on all above
- Task 10 depends on all above
