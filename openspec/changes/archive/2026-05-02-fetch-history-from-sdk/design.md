## Context

The application uses opencode SDK for AI chat functionality. Currently:
- User messages are saved to local SQLite via `sessionService.sendMessage()`
- AI responses are supposed to be saved via `message_completed` event, but that code was just added and not fully tested
- Frontend loads history via `api.sessions.getMessages()` → backend `/sessions/:sessionId/messages` → `db.getMessagesBySessionId()`

The opencode SDK provides `client.session.messages({ sessionID })` to fetch all messages directly.

## Goals / Non-Goals

**Goals:**
- Fetch session messages from opencode SDK instead of local DB
- Simplify architecture by removing redundant storage
- Ensure history persists across page refreshes

**Non-Goals:**
- Keep local DB for other purposes (sessions, projects metadata)
- Modify AI response streaming logic

## Decisions

### 1. Fetch messages from SDK

**Decision**: Call `client.session.messages(sessionID)` from opencode SDK instead of `db.getMessagesBySessionId()`

**Rationale**: The SDK maintains complete message history including all AI responses. No need to duplicate storage.

**Implementation**:
```typescript
// In opencode.ts service
async getSessionMessages(ocSessionId: string): Promise<ChatMessage[]> {
  const client = this.getClient(projectPath);
  const response = await client.session.messages({ sessionID: ocSessionId });
  return mapSdkMessagesToChatMessages(response);
}
```

### 2. Update message format

The SDK message format differs from our `ChatMessage` type. Need a mapper:

```typescript
function mapSdkMessagesToChatMessages(sdkMessages: any[]): ChatMessage[] {
  return sdkMessages.map(msg => ({
    id: msg.id,
    sessionId: msg.sessionId,
    role: msg.role, // "user" | "assistant"
    content: extractTextContent(msg.parts),
    timestamp: msg.createdAt,
  }));
}

function extractTextContent(parts: any[]): string {
  return (parts || [])
    .filter(p => p.type === "text")
    .map(p => p.text)
    .join("");
}
```

### 3. Update `session.ts` to use SDK

Remove dependency on `db.getMessagesBySessionId()`:

```typescript
export async function getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
  const session = db.getSessionById(sessionId);
  if (!session?.opencodeSessionId) {
    return [];
  }
  return openCodeService.getSessionMessages(session.opencodeSessionId);
}
```

### 4. Remove `message_completed` DB save logic

Remove the `db.createMessage()` call in `translateAndEmitEvent()` from `opencode.ts`.

## Risks / Trade-offs

- [Risk] SDK messages API may have different pagination/filtering → [Mitigation] Use `limit` and `before` params if needed
- [Risk] SDK failure means no history → [Mitigation] Show error, user can continue conversation
- [Risk] Message format differences → [Mitigation] Robust mapper function handles edge cases

## Migration Plan

1. Add `getSessionMessages()` method to opencode service
2. Update `session.ts` to call SDK method
3. Remove `db.createMessage()` from `message_completed` handler
4. Test: Refresh page, verify history loads correctly

## Open Questions

- Should we add caching for messages? (No for now - SDK is the source of truth)
- How to handle very large histories? (Defer pagination to future work)