## 1. IME submit guard

- [x] 1.1 Audit `AIChat` submit flow against `@ant-design/x` `Sender` Enter handling and identify the single page-level veto path.
- [x] 1.2 Replace the current composition-only guard with an IME confirmation suppression mechanism that blocks the Enter used to accept a candidate.
- [x] 1.3 Keep `handleSend` aligned with the keyboard guard so normal Enter send and `Shift+Enter` newline behavior remain intact after composition settles.

## 2. Render-safe bottom anchoring

- [x] 2.1 Refactor `AIChat` auto-scroll orchestration so message and tool-update handlers request bottom anchoring instead of scrolling immediately after state mutation.
- [x] 2.2 Apply the actual scroll after the updated message list has rendered, with explicit handling for user send and optimistic assistant placeholder visibility.
- [x] 2.3 Ensure streaming deltas and tool activity keep the latest reply visible without leaving the list stranded on a blank region.

## 3. Verification

- [x] 3.1 Manually verify that IME candidate confirmation with Enter does not send in affected browser/input-method flows.
- [x] 3.2 Manually verify that pressing Enter after composition has fully completed still sends, and `Shift+Enter` still inserts a newline.
- [x] 3.3 Manually verify that sending from a scrolled-up history position immediately reveals the newest bubbles and no white screen remains until manual scrolling.
