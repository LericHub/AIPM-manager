# Tasks: Fix SDK Event Subscription

## Task 1: Fix SDK Event Subscription in `opencode.ts`

**File**: `src/server/src/services/opencode.ts`

**Steps**:
1. [x] Locate the `subscribeToSession()` method
2. [x] Fix the event subscription call:
   - Move the event callback into the `options` object
   - Use `onSseEvent` property instead of second argument
3. [x] Verify the change compiles

**Expected Code Change**:
```typescript
// Before (broken):
(client.event as any).subscribe(
  { directory: projectPath },
  (event: any) => { this.translateAndEmitEvent(ocSessionId, event); }
);

// After (fixed):
const result = await (client.event as any).subscribe(
  { directory: projectPath },
  { 
    onSseEvent: (event: any) => { 
      this.translateAndEmitEvent(ocSessionId, event);
    }
  }
);
```

---

## Task 2: Complete Event Type Mapping in `translateAndEmitEvent()`

**File**: `src/server/src/services/opencode.ts`

**Steps**:
1. [x] Locate the `translateAndEmitEvent()` method
2. [x] Add mapping for `message.part.delta`:
   - Extract `delta` from `event.properties.delta`
   - Emit `message_delta` event
3. [x] Add mapping for `session.updated`:
   - Emit `session_updated` event with appropriate status
4. [x] Add mapping for `session.idle`:
   - Emit `session_updated` event with `status: "idle"`
5. [x] Add mapping for `session.error`:
   - Extract error message from `event.properties.error`
   - Emit `error` event
6. [x] Add warning log for unknown event types
7. [ ] Verify all mappings work correctly

**Expected Code Additions**:
```typescript
// Add to translateAndEmitEvent():
else if (sdkEvent.type === "message.part.delta") {
  sseEvent = {
    type: "message_delta",
    data: { delta: sdkEvent.properties?.delta || "" }
  };
} else if (sdkEvent.type === "session.idle") {
  sseEvent = {
    type: "session_updated",
    data: { status: "idle" }
  };
} else if (sdkEvent.type === "session.error") {
  sseEvent = {
    type: "error",
    data: { message: sdkEvent.properties?.error?.data?.message || "Unknown error" }
  };
} else {
  logger.warn("[OpenCode] Unknown SDK event type", { eventType: sdkEvent.type });
}
```

---

## Task 3: Update Logging in `opencode.ts` to Use Winston

**File**: `src/server/src/services/opencode.ts`

**Steps**:
1. [x] Replace all `console.log()` with `logger.info()`
2. [x] Replace all `console.warn()` with `logger.warn()`
3. [x] Replace all `console.error()` with `logger.error()`
4. [x] Add metadata to logs (sessionId, eventType, etc.)
5. [x] Verify all logs are using Winston consistently

**Examples**:
```typescript
// Before:
console.log("[OpenCode Mock] simulateResponse called for session:", ocSessionId);

// After:
logger.info("[OpenCode] simulateResponse called", { ocSessionId });
```

---

## Task 4: Update Logging in `session.ts` to Use Winston

**File**: `src/server/src/services/session.ts`

**Steps**:
1. [x] Replace all `console.log()` with `logger.info()`
2. [x] Replace all `console.warn()` with `logger.warn()`
3. [x] Replace all `console.error()` with `logger.error()`
4. [x] Add metadata to logs (sessionId, etc.)
5. [x] Verify all logs are using Winston consistently

---

## Task 5: Update Logging in `sessions.ts` Route to Use Winston

**File**: `src/server/src/routes/sessions.ts`

**Steps**:
1. [x] Replace `console.error()` with `logger.error()`
2. [x] Add metadata to logs (sessionId, requestId, etc.)
3. [x] Verify all logs are using Winston consistently

---

## Task 6: Test the Complete Flow

**Steps**:
1. [ ] Start OpenCode server on port 4096
2. [ ] Start BFF server on port 3001
3. [ ] Start Frontend on port 5173
4. [ ] Open browser and navigate to the chat page
5. [ ] Send a test message
6. [ ] Verify the following in BFF logs:
   - [ ] Message received
   - [ ] SDK prompt called
   - [ ] Events received from SDK
   - [ ] Events translated and emitted
7. [ ] Verify the following in Frontend:
   - [ ] User message appears
   - [ ] AI response appears (streaming)
   - [ ] Status updates are visible
8. [ ] Verify no errors in any logs

---

## Task 7: Edge Case Testing

**Steps**:
1. [ ] Test what happens when OpenCode server is not running
2. [ ] Test what happens when SDK connection drops
3. [ ] Test what happens with unknown event types
4. [ ] Verify error handling works correctly
5. [ ] Verify retries work (SDK built-in)

---

## Verification Checklist

- [x] All `console.log` replaced with Winston logger
- [x] SDK event subscription uses `onSseEvent` in options
- [x] All relevant SDK event types are mapped
- [ ] Frontend receives AI responses via `message_delta`
- [ ] Frontend receives status updates via `session_updated`
- [ ] Errors are properly handled and logged
- [ ] No regressions in existing functionality
