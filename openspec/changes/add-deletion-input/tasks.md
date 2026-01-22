# Tasks: Add Deletion Input

## Task List

### 1. Create DeletionInput component

- [ ] Run `npx shadcn@latest add button input label card` to install components
- [ ] Create `components/deletion-input/DeletionInput.tsx`
- [ ] Implement layout using ShadCN `Card` for container
- [ ] Use ShadCN `Input` and `Label` for start/end fields
- [ ] Add `Button` components for Apply and Clear
- [ ] Add error message display area (using Tailwind text-destructive)
- **Validation**: Component renders form elements nicely styled

### 2. Implement input validation

- [ ] Export `validateDeletion` function from `lib/dmd/core.ts`
- [ ] Import and use `validateDeletion` in component for pre-validation
- [ ] Check both fields are filled
- [ ] Check values are integers 1-79
- [ ] Check start ≤ end
- [ ] Display appropriate error messages
- **Validation**: Invalid inputs show errors, valid inputs proceed

### 3. Wire up to useDmdLogic

- [ ] Update VisualizerContainer to manage deletion state
- [ ] Pass onApply → setDeletion
- [ ] Pass onClear → clearDeletion
- [ ] Pass currentDeletion for form state sync
- **Validation**: Form actions update hook state

### 4. Add deleted exon styling

- [ ] Update Exon component to accept `isDeleted` prop
- [ ] Apply opacity + grayscale to deleted exons
- [ ] Ensure phase indicators also dim when deleted
- **Validation**: Deleted exons are visually distinct

### 5. Update SvgRenderer

- [ ] Accept `deletedExonIds: Set<number>` prop
- [ ] Pass `isDeleted={deletedExonIds.has(exon.id)}` to each Exon
- **Validation**: Correct exons are marked as deleted

### 6. Style the input form

- [ ] Add responsive layout (stack on mobile) using Tailwind classes
- [ ] Style error messages (red, visible) using `text-destructive`
- [ ] Style buttons (Apply primary, Clear secondary/outline)
- **Validation**: Form looks polished and accessible

### 7. Integration testing

- [ ] Test valid deletion range (e.g., 45-50)
- [ ] Test single exon deletion (e.g., 51-51)
- [ ] Test boundary deletions (1-5, 75-79)
- [ ] Test clear functionality
- [ ] Test invalid inputs (0, 80, start > end)
- **Validation**: All scenarios work correctly

### 8. Automated Testing

- [ ] Implement unit tests for `DeletionInput` (validation, callbacks)
- [ ] Implement integration tests for `useDmdLogic` deletion state
- [ ] Implement browser interaction test (Apply/Clear flow)
- **Validation**: All tests pass

## Dependencies

- Task 1 is independent
- Tasks 2-3 depend on Task 1
- Task 4 is independent of input work
- Tasks 5-6 can be done in parallel
- Task 7 depends on all above
- Task 8 depends on Task 7
