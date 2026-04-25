# Design: Fix SDK Event Subscription

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Current Flow (Broken)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Frontend → BFF → OpenCode Server                             │
│              ↓                                                  │
│         SDK Event Subscription ❌ WRONG                         │
│              ↓                                                  │
│         No events received!                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      Fixed Flow                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Frontend → BFF → OpenCode Server                             │
│              ↓                                                  │
│         SDK Event Subscription ✅ CORRECT                       │
│              ↓                                                  │
│         Event type mapping                                      │
│              ↓                                                  │
│         SSE events to Frontend ✅                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Component Design

### 1. OpenCode Service (`src/server/src/services/opencode.ts`)

#### Changes Needed:

**A. Fix `subscribeToSession()` method**

**Current (Broken):**
```typescript
(client.event as any).subscribe(
  { directory: projectPath },
  (event: any) => { /* callback */ }  // ❌ Wrong position
);
```

**Fixed:**
```typescript
const result = await (client.event as any).subscribe(
  { directory: projectPath },
  { 
    onSseEvent: (event: any) => {  // ✅ Correct: in options
      this.translateAndEmitEvent(ocSessionId, event);
    }
  }
);
```

**B. Complete `translateAndEmitEvent()` method**

Add mappings for all relevant SDK event types:

| SDK Event Type | Our SSE Event Type | Notes |
|----------------|-------------------|-------|
| `message.part.delta` | `message_delta` | Extract `delta` from `properties.field` and `properties.delta` |
| `session.updated` | `session_updated` | Map session status |
| `session.idle` | `session_updated` | Set status to "idle" |
| `session.error` | `error` | Extract error message |
| (Future) `tool.call` | `tool_call` | For tool calls |
| (Future) `tool.result` | `tool_result` | For tool results |

**C. Update all logging to use Winston**

Replace all `console.log` with `logger.info`, `logger.warn`, `logger.error`

### 2. Session Service (`src/server/src/services/session.ts`)

#### Changes Needed:

**A. Update all logging to use Winston**

Replace:
- `console.log()` → `logger.info()`
- `console.warn()` → `logger.warn()`
- `console.error()` → `logger.error()`

### 3. Routes (`src/server/src/routes/sessions.ts`)

#### Changes Needed:

**A. Update logging to use Winston**

Replace `console.error()` with `logger.error()`

## Data Flow

### Message Flow with Events:

```
1. User sends message in Frontend
   ↓
2. Frontend calls POST /api/sessions/:id/messages
   ↓
3. BFF receives request
   ↓
4. BFF calls openCodeService.sendMessage()
   ↓
5. openCodeService calls SDK: client.session.prompt()
   ↓
6. OpenCode Server processes message
   ↓
7. OpenCode Server generates events:
   - session.updated (status: running)
   - message.part.delta (multiple times)
   - session.updated (status: idle)
   ↓
8. BFF receives events via SDK event subscription (onSseEvent)
   ↓
9. openCodeService.translateAndEmitEvent() maps events
   ↓
10. Events emitted to all registered listeners
    ↓
11. SSE route writes events to response stream
    ↓
12. Frontend receives SSE events and updates UI
```

## Error Handling

### SDK Event Subscription Errors:

- If `onSseError` is called, log error and continue
- If the connection drops, SDK will automatically retry (built-in)
- Log all errors with Winston logger

### Event Translation Errors:

- If an unknown event type is received, log a warning but don't crash
- Skip events that can't be translated

## Logging Strategy

### Consistent Logging Levels:

| Level | Usage |
|-------|-------|
| `DEBUG` | Detailed internal state |
| `INFO` | Normal operations (session created, message sent, event received) |
| `WARN` | Recoverable issues (unknown event type, SDK retry) |
| `ERROR` | Unrecoverable errors |

### Log Format:

All logs should include:
- Session ID when applicable
- Event type when applicable
- Relevant metadata

Example:
```typescript
logger.info("[OpenCode] Received SDK event", { 
  ocSessionId, 
  eventType: sdkEvent.type 
});
```
