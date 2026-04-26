## Context

`src/app/pages/AIChat.tsx` currently tries to guard IME submission with page-level `isComposing` state and an `onKeyDown` handler passed into `@ant-design/x` `Sender`. The underlying `Sender` implementation also maintains its own composition state and can trigger submission directly on Enter. This creates a timing gap in browsers where `compositionend` fires before the Enter keydown used to confirm an IME candidate.

The same page also invokes `scrollToBottom()` immediately after state updates that append optimistic messages or streaming content. When the user is reading older history, that eager scroll can run before the latest bubble and bottom anchor are fully committed, leaving the scroll container temporarily positioned into blank space until the next manual scroll or layout update.

## Goals / Non-Goals

**Goals:**
- Make Enter confirmation during IME composition non-submitting across supported browser/input-method timing differences.
- Ensure there is a single reliable submission gate for chat input behavior instead of partially duplicated composition checks.
- Make send and streaming updates reliably reveal the newest visible bubble when the user was not already at the bottom.
- Preserve existing chat semantics for normal send, `Shift+Enter` newline, optimistic message rendering, and SSE updates.

**Non-Goals:**
- No backend API or SSE protocol changes.
- No redesign of the chat layout, virtualization, or history loading model.
- No attempt to change user-controlled scrolling behavior outside new-message anchoring.

## Decisions

### D1: Treat IME submit suppression as a dedicated guard, not only a mirrored composing flag

**Choice:** Introduce a page-level suppression signal for the Enter key that immediately follows IME confirmation, instead of relying only on a boolean `isComposing` that is cleared on `compositionend`.

**Rationale:**
- `Sender` already tracks composition internally, so a second external boolean is not authoritative by itself.
- Safari and some IME flows can emit `compositionend` before the Enter keydown that selects the candidate, which means `isComposing === false` is not sufficient to decide that submission is safe.
- A dedicated suppression window for the confirmation Enter maps better to the actual bug: the candidate should be accepted, but that same Enter must not submit.

**Alternatives considered:**
- Keep the current `setTimeout(..., 0)` approach only: rejected because it still depends on event ordering and does not align with `Sender`'s internal submit path.
- Remove all external guarding and trust `Sender`: rejected because the observed bug shows the default behavior is insufficient for this product's expected IME behavior.

### D2: Make the page-level key handler the authoritative veto for submission

**Choice:** Keep submission rules centralized in the page by ensuring the handler passed to `Sender` can explicitly veto Enter submission whenever IME confirmation or other disallowed states are active.

**Rationale:**
- `Sender`'s `onKeyDown` contract allows returning `false` to stop its internal Enter-driven `triggerSend()` path.
- The page already owns business conditions such as `isGenerating`, `activeSessionId`, and optimistic message timing, so submit eligibility belongs there.
- This avoids diverging logic where `handleSend` blocks after `Sender` has already decided to submit.

**Alternatives considered:**
- Accept duplicate validation in both `onKeyDown` and `handleSend` without a clear authority: rejected because it makes regressions harder to reason about.

### D3: Move bottom anchoring to render-safe timing

**Choice:** Separate "request scroll to latest" from the actual DOM scroll operation, and perform the scroll after React has committed the new message list state.

**Rationale:**
- The current `setSessions(...); scrollToBottom();` ordering can run against stale layout.
- A render-driven anchor aligns the scroll with the actual presence of the optimistic user bubble, streaming assistant bubble, or updated tool-call block.
- This directly addresses the observed white-screen symptom when the user sends while scrolled up.

**Alternatives considered:**
- Keep direct scrolling in event handlers only: rejected because those handlers fire before DOM commit.
- Only force `scrollTop = scrollHeight` with no anchor/effect strategy: rejected because it still suffers from timing races when the height has not updated yet.

### D4: Use different scroll intent for explicit send versus passive streaming

**Choice:** Treat user send as a strong "jump to newest message" event, while preserving smooth follow behavior for streamed deltas and tool updates.

**Rationale:**
- When the user actively sends a message from older history, the expected destination is the latest bubble immediately.
- Streaming and tool events benefit from a softer follow behavior once the list is already anchored.
- Distinguishing these intents reduces the chance of visually landing in an intermediate blank state.

## Risks / Trade-offs

[Risk] IME behavior varies across browsers and input methods, so a guard that is too aggressive could block a legitimate send immediately after composition.
→ Mitigation: scope suppression to the confirmation Enter only, and preserve normal Enter behavior once composition has fully settled.

[Risk] Additional scroll coordination state can make message rendering logic harder to follow.
→ Mitigation: keep one explicit "needs bottom anchor" path instead of scattering direct scroll calls across event handlers.

[Risk] Forcing the list to bottom on send may override a user intentionally reading history.
→ Mitigation: restrict forced anchoring to explicit send and latest-message updates, which matches the requested UX for this screen.

[Risk] Behavior remains coupled to third-party `Sender` internals.
→ Mitigation: design around the documented `onKeyDown` veto contract rather than patching or forking the library.

## Migration Plan

- No data migration required.
- Ship as a frontend-only behavior fix in `AIChat`.
- If regression is reported, rollback is limited to reverting the page-level keyboard and scroll orchestration changes.

## Open Questions

- Whether the final implementation should also use additional IME heuristics such as Enter `keyCode === 229` as a defensive fallback for specific browsers.
- Whether auto-scroll should also be triggered after initial history hydration when the active session loads, or only for new outgoing/incoming updates.
