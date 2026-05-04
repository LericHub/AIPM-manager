## Why

Currently, the chat history is loaded from a local SQLite database and AI responses are saved to it during generation. This approach has two issues:
1. The database doesn't store AI responses after streaming completes, causing history to be lost on page refresh
2. Maintaining a separate local storage is redundant when the opencode SDK provides a native API to retrieve session messages

## What Changes

- Remove local database message storage logic for AI responses
- Modify `opencode.ts` service to remove `db.createMessage()` calls
- Update frontend to fetch history directly from opencode SDK via backend API
- Add backend endpoint that calls `client.session.messages(sessionID)` from SDK
- Update `session.ts` to use SDK messages API instead of local DB

## Capabilities

### New Capabilities

- `history-fetch-from-sdk`: Fetch session messages directly from opencode SDK without local storage

## Impact

- **Modified**: `src/server/src/services/opencode.ts` - Remove message persistence logic
- **Modified**: `src/server/src/services/session.ts` - Use SDK messages API
- **Modified**: `src/server/src/routes/sessions.ts` - Endpoint implementation
- **Modified**: `src/app/pages/AIChat.tsx` - Already updated to load history on mount
- **Removed**: `message_completed` event handler that saves to DB (no longer needed)