## Why

The current chat regression breaks the primary reply experience: the UI shows an empty assistant bubble immediately after send, then stops rendering later streaming deltas even though the backend continues to receive them. At the same time, we still need to preserve the new wireframe workflow that parses AI output into the tldraw canvas and reports a clear final success or failure state.

## What Changes

- Restore the previous streaming reply behavior so one optimistic assistant bubble continues to accumulate deltas for the full lifetime of a reply.
- Separate streaming-time bubble updates from completion-time wireframe handling so wireframe-specific parsing and status logic cannot break normal text rendering.
- Add an explicit message-correlation contract between BFF SSE events and the frontend so streamed deltas, completion events, and optimistic messages stay aligned even when event order varies.
- Keep wireframe generation as a completion-stage capability: final payload parsing, canvas update, and success or error presentation happen after the reply is stable.
- Tighten reply state transitions so assistant creation, streaming, completion, stop, and wireframe-result states are handled deterministically.

## Capabilities

### New Capabilities
- `chat-response-timeline`: define the expected frontend behavior for assistant bubble creation, streaming updates, and final completion ordering.
- `message-correlation-protocol`: define the SSE payload fields and client correlation rules needed to align optimistic assistant messages with backend message events.

### Modified Capabilities
- `ai-wireframe-generation`: change wireframe generation requirements so wireframe parsing and result presentation happen at completion time without regressing normal streaming chat bubbles.

## Impact

- Affected frontend code: `src/app/pages/AIChat.tsx`, reply rendering state, optimistic message handling, and wireframe completion flow.
- Affected backend code: `src/server/src/services/opencode.ts` SSE translation and any related API typings that describe delta/completion payloads.
- Affected contracts: frontend/BFF event ordering assumptions, message correlation fields, and wireframe completion behavior.
- Dependencies: existing OpenCode SSE event model, current tldraw wireframe parsing flow, and existing chat send/stop behavior.
