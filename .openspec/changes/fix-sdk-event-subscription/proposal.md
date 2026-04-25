# Fix SDK Event Subscription

## What

Fix the OpenCode SDK event subscription mechanism in the BFF service to properly receive and forward events from the OpenCode server to the frontend via SSE.

## Why

Currently, when a user sends a message:
1. The message is successfully sent to the OpenCode server
2. The OpenCode server processes it and generates internal events
3. BUT the BFF's SDK event subscription is not working correctly
4. So the frontend never receives any AI responses or status updates

The root causes are:
1. The event subscription callback is being passed incorrectly to the SDK
2. The SDK expects `onSseEvent` in the `options` parameter, not as a second argument
3. The event type mapping from SDK events to our internal SSE events needs to be completed

## Impact

- Users can send messages but never see AI responses
- The chat feels broken and unresponsive
- No way to see progress or tool calls

## Scope

### In Scope
- Fix SDK event subscription in `openCodeService.subscribeToSession()`
- Complete event type mapping from SDK events to our SSE events
- Add proper error handling for SDK event subscription
- Update all `console.log` to use Winston logger for consistency

### Out of Scope
- Changing the overall architecture
- Adding new features unrelated to event subscription
- Modifying frontend code (only BFF changes needed)

## Success Criteria

- [ ] Frontend receives `message_delta` events and displays AI responses
- [ ] Frontend receives `session_updated` events with status changes
- [ ] Frontend receives `tool_call` and `tool_result` events when applicable
- [ ] Frontend receives `error` events when something goes wrong
- [ ] All BFF logs use Winston logger consistently
