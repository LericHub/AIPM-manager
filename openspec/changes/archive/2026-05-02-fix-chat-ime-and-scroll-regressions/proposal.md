## Why

AIChat still has two user-visible regressions after earlier interaction fixes: IME confirmation can still submit a message when Enter should only accept the candidate, and sending while scrolled away from the bottom can leave the message pane visually blank until the user scrolls again. Both issues break core chat input behavior and make the conversation view feel unreliable.

## What Changes

- Tighten chat submit gating so IME composition confirmation, including browser-specific composition timing differences, does not trigger message send.
- Align the chat input submit path with the underlying `Sender` component so page-level guards and component-level Enter handling cannot diverge.
- Move message list auto-scroll behavior to a render-safe timing model so sending or streaming new content from a non-bottom position always lands on the newest visible bubble.
- Preserve the expected authoring behavior: Enter sends only when composition is complete and allowed, and `Shift+Enter` continues to insert a newline.

## Capabilities

### New Capabilities
- `chat-ime-submit-guard`: Prevent chat submission while an IME candidate is being confirmed, including cross-browser composition ordering differences.
- `chat-message-bottom-anchor`: Keep the chat list anchored to the latest message after send and streaming updates, even when the user was previously viewing older history.

### Modified Capabilities

## Impact

- **Affected code**: `src/app/pages/AIChat.tsx`, and behavior coupled to `@ant-design/x` `Sender` keyboard submission semantics
- **UI behavior**: chat input Enter handling, composition lifecycle handling, and message list scroll timing
- **APIs**: no backend or network API changes expected
- **Dependencies**: no new package dependencies expected
