# Tasks: Add Deletion Input

## Task List

### 1. Create DeletionInput component

- [x] Run `npx shadcn@latest add button input label card` to install components
- [x] Create `components/deletion-input/DeletionInput.tsx`
- [x] Implement layout using ShadCN `Card` for container
- [x] Use ShadCN `Input` and `Label` for start/end fields
- [x] Add `Button` components for Apply and Clear
- [x] Add error message display area (using Tailwind text-destructive)
- **Validation**: Component renders form elements nicely styled

### 2. Implement input validation

- [x] Export `validateDeletion` function from `lib/dmd/core.ts`
- [x] Import and use `validateDeletion` in component for pre-validation
- [x] Check both fields are filled
- [x] Check values are integers 1-79
- [x] Check start ≤ end
- [x] Display appropriate error messages
- **Validation**: Invalid inputs show errors, valid inputs proceed

### 3. Wire up to useDmdLogic

- [x] Update VisualizerContainer to manage deletion state
- [x] Pass onApply → setDeletion
- [x] Pass onClear → clearDeletion
- [x] Pass currentDeletion for form state sync
- **Validation**: Form actions update hook state

### 4. Add deleted exon styling

- [x] Update Exon component to accept `isDeleted` prop
- [x] Apply opacity + grayscale to deleted exons
- [x] Ensure phase indicators also dim when deleted
- **Validation**: Deleted exons are visually distinct

### 5. Update SvgRenderer

- [x] Accept `deletedExonIds: Set<number>` prop
- [x] Pass `isDeleted={deletedExonIds.has(exon.id)}` to each Exon
- **Validation**: Correct exons are marked as deleted

### 6. Style the input form

- [x] Add responsive layout (stack on mobile) using Tailwind classes
- [x] Style error messages (red, visible) using `text-destructive`
- [x] Style buttons (Apply primary, Clear secondary/outline)
- **Validation**: Form looks polished and accessible

### 7. Integration testing

- [x] Test valid deletion range (e.g., 45-50)
- [x] Test single exon deletion (e.g., 51-51)
- [x] Test boundary deletions (1-5, 75-79)
- [x] Test clear functionality
- [x] Test invalid inputs (0, 80, start > end)
- **Validation**: All scenarios work correctly

### 8. Automated Testing

- [x] Implement unit tests for `DeletionInput` (validation, callbacks)
- [x] Implement integration tests for `useDmdLogic` deletion state
- [x] Implement browser interaction test (Apply/Clear flow)
- **Validation**: All tests pass

## Dependencies

- Task 1 is independent
- Tasks 2-3 depend on Task 1
- Task 4 is independent of input work
- Tasks 5-6 can be done in parallel
- Task 7 depends on all above
- Task 8 depends on Task 7
