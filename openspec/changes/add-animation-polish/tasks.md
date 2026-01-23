# Tasks: Add Animation Polish

## Task List

### 1. Install and configure Framer Motion

- [ ] Verify framer-motion is installed
- [ ] Configure `LazyMotion` with `domMax` to optimize bundle size
- [ ] Use `m` components instead of `motion` where possible
- [ ] Set up LayoutGroup provider if needed
- **Validation**: Imports work, bundle analysis shows efficient loading

### 2. Add exon layout animations

- [ ] Wrap Exon components in `m.g` (was motion.g)
- [ ] Add `layout` prop for automatic position animations
- [ ] Configure spring physics (stiffness: 300, damping: 30)
- **Validation**: Exons animate position when deleted

### 3. Add deleted exon fade animation

- [ ] Animate opacity and scale when `isDeleted` changes
- [ ] Stagger exit before layout shift
- [ ] Ensure smooth transition sequence
- **Validation**: Deleted exons fade out before collapse

### 4. Add diagnosis panel animation

- [ ] Wrap DiagnosisPanel in AnimatePresence
- [ ] Add entrance animation (fade + slide)
- [ ] Add exit animation for when cleared
- **Validation**: Panel animates in/out smoothly

### 5. Add break site pulse animation

- [ ] Add scale pulse to BreakSiteIndicator
- [ ] Limit to 2-3 pulses (not infinite)
- [ ] Ensure visibility after pulse completes
- **Validation**: Break site draws attention on appearance

### 6. Implement auto-scroll

- [ ] Add ref to break site element
- [ ] Use scrollIntoView on deletion apply
- [ ] Use primitive dependencies (start/end) for useEffect
- **Validation**: Viewport centers on deletion site without loops

### 7. Add reduced motion support

- [ ] Use useReducedMotion hook
- [ ] Disable or minimize animations when preferred
- [ ] Test with "Reduce motion" system setting
- **Validation**: Animations disabled respect preference

### 8. Performance testing

- [ ] Profile with Chrome DevTools Performance tab
- [ ] Check for jank during 79-exon animations
- [ ] Validate `will-change: transform` usage on SVG groups
- [ ] Optimize if frame drops below 60fps
- **Validation**: Smooth 60fps animations

### 9. Visual polish and timing

- [ ] Fine-tune animation durations and delays
- [ ] Ensure sequence follows design (Scroll -> Fade/Collapse -> Diagnosis)
- [ ] Verify scroll happens BEFORE significant layout changes
- [ ] Test various deletion sizes (single, small, large)
- **Validation**: Animations feel polished and intentional

### 10. Automated Testing

- [ ] Implement unit tests for motion wrappers
- [ ] Implement browser-based check for reduced motion preference
- [ ] Verify no console warnings regarding Framer Motion
- **Validation**: Tests pass, clean console

## Dependencies

- Task 1 is independent
- Tasks 2-6 depend on Task 1, can be parallel
- Task 7 should be done early
- Tasks 8-9 depend on all above
- Task 10 depends on all above
