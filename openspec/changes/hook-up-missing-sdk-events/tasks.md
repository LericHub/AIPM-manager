## 1. Type Definitions

- [x] 1.1 Extend `SSEEventType` in `src/server/src/types/index.ts` to add: `"message_completed"`, `"reasoning_delta"`, `"step_start"`, `"step_finish"`, `"file_change"`, `"subtask_start"`, `"agent_switch"`, `"context_compaction"`, `"session_diff"`
- [x] 1.2 Extend `SSEEvent.data` structure in `src/server/src/types/index.ts` to support new event payloads (or use `Record<string, unknown>` as now)
- [x] 1.3 Sync `SSEEventType` in `src/app/api/client.ts` to match backend types exactly

## 2. Fix session.status Event Mapping

- [x] 2.1 In `translateAndEmitEvent` (`opencode.ts`), change the `"status"` match to `"session.status"` with proper `SessionStatus` type handling
- [x] 2.2 Map `SessionStatus.type = "busy"` → `session_updated { status: "running" }`
- [x] 2.3 Map `SessionStatus.type = "idle"` → `session_updated { status: "idle" }`
- [x] 2.4 Map `SessionStatus.type = "retry"` → `session_updated { status: "retry", attempt, message, next }`
- [x] 2.5 Remove the now-dead `"status"` and `"session.active"` match branches

## 3. Add message.updated Mapping

- [x] 3.1 In `translateAndEmitEvent`, add `"message.updated"` branch → emit `message_completed` with full `data.properties.info` (Message object)

## 4. Add message.part.updated Multi-Dispatch

- [x] 4.1 Add `"message.part.updated"` branch in `translateAndEmitEvent` that reads `data.properties.part`
- [x] 4.2 Dispatch `part.type = "tool"` with `state.status = "completed"` → `tool_result` (output, time)
- [x] 4.3 Dispatch `part.type = "tool"` with `state.status IN ("pending","running")` → `tool_call` (input, status)
- [x] 4.4 Dispatch `part.type = "tool"` with `state.status = "error"` → `tool_result` with error field
- [x] 4.5 Dispatch `part.type = "reasoning"` → `reasoning_delta` (text, time)
- [x] 4.6 Dispatch `part.type = "step-start"` → `step_start` (snapshot)
- [x] 4.7 Dispatch `part.type = "step-finish"` → `step_finish` (reason, cost, tokens, snapshot)
- [x] 4.8 Dispatch `part.type = "file"` → `file_change` (mime, filename, url, source)
- [x] 4.9 Dispatch `part.type = "subtask"` → `subtask_start` (prompt, agent, model, command)
- [x] 4.10 Dispatch `part.type = "agent"` → `agent_switch` (name, source)
- [x] 4.11 Dispatch `part.type = "retry"` → `session_updated { status: "retry", attempt, error }`
- [x] 4.12 Dispatch `part.type = "compaction"` → `context_compaction` (auto, overflow)
- [x] 4.13 Skip `part.type = "text"` (already handled by `message.part.delta`)

## 5. Add session.updated Mapping

- [x] 5.1 Add `"session.updated"` branch in `translateAndEmitEvent` → emit `session_updated` with `data.session = data.properties.info` (full Session object)
- [x] 5.2 Ensure `session_updated` can carry both `status` (from session.status) and `session` (from session.updated) fields simultaneously

## 6. Add session.diff Mapping

- [x] 6.1 Add `"session.diff"` branch in `translateAndEmitEvent` → emit `session_diff` with `data.diff = data.properties.diff`

## 7. Frontend Event Handlers

- [x] 7.1 Add `message_completed` handler in `AIChat.tsx`: replace/update message with `data.message`
- [x] 7.2 Add `reasoning_delta` handler in `AIChat.tsx`: append to a reasoning display area or ignore initially
- [x] 7.3 Add `step_start` / `step_finish` handlers in `AIChat.tsx`: update step progress indicators
- [x] 7.4 Add `file_change` handler in `AIChat.tsx`: list changed files in chat or ignore initially
- [x] 7.5 Add `subtask_start` handler in `AIChat.tsx`: show subtask prompt/agent info
- [x] 7.6 Add `agent_switch` handler in `AIChat.tsx`: show agent switching notification
- [x] 7.7 Add `context_compaction` handler in `AIChat.tsx`: show compaction warning
- [x] 7.8 Add `session_diff` handler in `AIChat.tsx`: render file diffs (or ignore initially, just log)

## 8. Verification

- [x] 8.1 Verify all new event types are correctly emitted by adding temporary logging in `emitEvent`
- [ ] 8.2 Test a full prompt flow: confirm `session.status` (busy→idle) triggers correctly
- [ ] 8.3 Test tool call flow: confirm `tool_call` → `tool_result` fires with correct data
- [ ] 8.4 Test `message_completed` fires after message is fully generated
- [ ] 8.5 Test `session_diff` fires when AI modifies files
- [ ] 8.6 Verify old events (`message_delta`, existing `session_updated`, `tool_call`, `tool_result`) still work unchanged
