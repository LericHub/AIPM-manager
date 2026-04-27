## Context

The chat page currently mixes two responsibilities in one assistant-message path: streaming text rendering for the conversation bubble and completion-stage parsing for wireframe JSON. A recent change introduced assistant-message ID reconciliation during `message_completed`, which is safe for completion-stage workflows but unsafe for the existing streaming path because `message_delta` updates still target the original optimistic assistant ID.

The result is a user-visible regression: the UI creates an empty assistant bubble immediately after send, then stops appending deltas once the message record is renamed to the server ID. At the same time, the product still needs the newer wireframe behavior: parse the final AI payload into tldraw, surface success or error status, and avoid rendering raw wireframe JSON directly in the chat bubble.

The design must therefore restore the old streaming stability without reverting the new wireframe capability.

## Goals / Non-Goals

**Goals:**
- Restore the previous single-bubble streaming behavior for normal assistant replies.
- Prevent completion-stage wireframe handling from mutating or breaking the streaming update path.
- Define a stable correlation contract between BFF SSE events and frontend assistant-message state.
- Preserve wireframe completion features: final payload parsing, canvas update, and explicit success or failure presentation.
- Keep the implementation small and local to the current frontend/BFF message flow.

**Non-Goals:**
- Redesign the chat UI or remove the optimistic assistant bubble pattern.
- Build a generic artifact framework for all future structured outputs.
- Replace the existing tldraw normalization strategy beyond what is already needed for accepted wireframe payloads.
- Change unrelated session, tool-call, or Penpot behavior.

## Decisions

### 1. Keep one stable assistant bubble identity during streaming
The frontend will preserve the optimistic assistant message ID as the active streaming target for the entire lifetime of the reply. It will not rename the visible streaming bubble during delta accumulation.

Rationale: this matches the previously working behavior and removes the regression at its source.

Alternative considered: continue reconciling the visible message ID during `message_completed` and update every downstream state reference. Rejected because it adds unnecessary state coupling to the most timing-sensitive path.

### 2. Move wireframe-specific logic behind a completion-stage branch
Wireframe parsing, canvas updates, and wireframe result status cards will execute only after the assistant reply is considered complete enough for final payload consumption. The streaming text bubble remains a normal chat message until that point.

Rationale: wireframe handling is a special completion-stage concern and should not participate in per-delta rendering decisions.

Alternative considered: encode wireframe semantics directly into the streaming state machine. Rejected because it increases branching in the hot path and makes normal text replies harder to reason about.

### 3. Add explicit backend-to-frontend message correlation fields
The BFF SSE translation layer will include backend message identifiers on delta events, not only completion events. The frontend will use this metadata as a correlation aid and future-proofing mechanism, but the immediate rendering path will continue to work even if the optimistic bubble remains the primary append target.

Rationale: event order is not guaranteed, and completion can precede some text deltas. Explicit correlation data reduces hidden assumptions.

Alternative considered: rely entirely on frontend-local optimistic IDs forever. Rejected because it leaves the protocol underspecified and makes future structured-output work more fragile.

### 4. Distinguish assistant creation from assistant completion
The frontend will treat early assistant `message_completed` events that only establish server-side message identity as metadata-bearing events, not as proof that the streamed content is finished. Final wireframe parsing will wait for the authoritative final payload path.

Rationale: observed event order shows assistant `message_completed` can arrive before later text deltas.

Alternative considered: treat any assistant `message_completed` as the end of the reply. Rejected because that is the direct cause of the current regression and is incompatible with the observed SSE ordering.

### 5. Preserve previous bubble UX while layering wireframe result summaries
For normal replies, the chat bubble keeps the previous "empty placeholder then streaming text" behavior. For wireframe replies, the final state can additionally show a success or failure summary, but only after the reply is stable and the canvas operation has either succeeded or failed.

Rationale: this satisfies both goals without changing the user’s familiar streaming experience.

Alternative considered: replace the bubble body with a wireframe status card as soon as the generation starts. Rejected because it obscures the original generation feedback and was part of the earlier UX regression.

## Risks / Trade-offs

- [Keeping the optimistic ID as the visible bubble identity can diverge from backend IDs] → Preserve backend IDs separately in metadata if needed, but do not let that metadata drive streaming rendering.
- [Completion ordering may vary across providers] → Use explicit SSE correlation fields and keep completion-stage logic tolerant of early assistant metadata events.
- [Wireframe completion logic could still read an incomplete payload] → Gate parsing on the final payload source and preserve clear error handling when structured or textual JSON is not usable.
- [Two identity systems can complicate debugging] → Keep the correlation contract explicit in specs and implementation comments so optimistic IDs and backend IDs are intentionally separated.

## Migration Plan

1. Adjust BFF SSE translation to emit correlation metadata for delta and completion events.
2. Restore the frontend streaming path so it no longer renames or invalidates the active bubble during delta accumulation.
3. Re-scope wireframe handling to the completion-stage branch and validate ordinary chat plus wireframe flows.
4. Verify stop, retry, and tool-call rendering still bind to the correct visible assistant bubble.

## Open Questions

- Whether the frontend should eventually persist both optimistic and backend assistant IDs on the same message record for diagnostics.
- Whether a future structured-output framework should reuse the same completion-stage branching pattern for non-wireframe artifacts.
