## 1. Restore Streaming Bubble Stability

- [x] 1.1 Audit `src/app/pages/AIChat.tsx` and remove the regression path that renames or invalidates the active optimistic assistant bubble during streaming.
- [x] 1.2 Restore the previous streaming update behavior so `message_delta` appends into one stable visible assistant bubble for the full reply lifecycle.
- [x] 1.3 Verify stop-state handling still marks the active assistant bubble correctly without creating a second bubble or losing streamed text.

## 2. Re-scope Wireframe Completion Handling

- [x] 2.1 Refactor wireframe-specific logic so JSON parsing, canvas updates, and wireframe result state happen only in the completion-stage branch.
- [x] 2.2 Preserve the previous chat bubble UX during wireframe generation while keeping final success and error result presentation for wireframe replies.
- [x] 2.3 Ensure wireframe failure handling does not erase or break the underlying streamed assistant reply content.

## 3. Strengthen Message Correlation Contract

- [x] 3.1 Update `src/server/src/services/opencode.ts` to include backend assistant message identifiers on translated delta events when available.
- [x] 3.2 Extend shared frontend API typings so delta and completion events can carry correlation metadata explicitly.
- [x] 3.3 Update frontend reply correlation logic to tolerate completion-before-delta ordering without dropping visible streaming content.

## 4. Verify Regressions and Target Behavior

- [x] 4.1 Run frontend and backend builds or equivalent verification for the touched chat and SSE code paths.
- [x] 4.2 Manually verify a normal text reply: one assistant bubble appears, deltas continue rendering, and completion does not freeze the bubble early.
- [x] 4.3 Manually verify a wireframe reply: normal streaming bubble behavior is preserved, final payload updates the canvas, and success or failure state is shown after completion.
