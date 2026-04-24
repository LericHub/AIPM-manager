## ADDED Requirements

### Requirement: Backend SHALL map session.status to session_updated event
The backend SHALL correctly match the SDK event `"session.status"` (not `"status"`) and emit a `session_updated` SSE event with the session status.

#### Scenario: session.status busy triggers isGenerating=true
- **WHEN** the SDK emits an SSE event with `event: "session.status"` and `data.properties.status.type = "busy"`
- **THEN** the backend SHALL emit an SSE event `{ type: "session_updated", data: { status: "running" } }` to the frontend

#### Scenario: session.status idle triggers isGenerating=false
- **WHEN** the SDK emits an SSE event with `event: "session.status"` and `data.properties.status.type = "idle"`
- **THEN** the backend SHALL emit an SSE event `{ type: "session_updated", data: { status: "idle" } }` to the frontend

#### Scenario: session.status retry carries retry info
- **WHEN** the SDK emits an SSE event with `event: "session.status"` and `data.properties.status.type = "retry"`
- **THEN** the backend SHALL emit an SSE event `{ type: "session_updated", data: { status: "retry", attempt: <number>, message: <string>, next: <number> } }` to the frontend

### Requirement: Backend SHALL map message.updated to message_completed event
The backend SHALL map the SDK `message.updated` event to a new `message_completed` BFF SSE event, carrying the complete Message object for final content verification.

#### Scenario: message.updated emits complete message
- **WHEN** the SDK emits an SSE event with `event: "message.updated"`
- **THEN** the backend SHALL emit an SSE event `{ type: "message_completed", data: { message: <Message object> } }` to the frontend

#### Scenario: message.updated with AssistantMessage
- **WHEN** the SDK emits `message.updated` with `data.properties.info.role = "assistant"`
- **THEN** the backend SHALL include the full AssistantMessage (content, toolCalls, metadata) in `data.message`

#### Scenario: message.updated with UserMessage
- **WHEN** the SDK emits `message.updated` with `data.properties.info.role = "user"`
- **THEN** the backend SHALL include the full UserMessage (content, metadata) in `data.message`

### Requirement: Backend SHALL dispatch message.part.updated by Part type
The backend SHALL inspect the `Part.type` from `message.part.updated` events and dispatch to the appropriate BFF SSE event type based on the Part type.

#### Scenario: ToolPart completed maps to tool_result
- **WHEN** the SDK emits `message.part.updated` with `part.type = "tool"` and `part.state.status = "completed"`
- **THEN** the backend SHALL emit `{ type: "tool_result", data: { toolName: part.tool, output: part.state.output, time: part.state.time } }`

#### Scenario: ToolPart pending/running maps to tool_call
- **WHEN** the SDK emits `message.part.updated` with `part.type = "tool"` and `part.state.status IN ("pending", "running")`
- **THEN** the backend SHALL emit `{ type: "tool_call", data: { toolName: part.tool, input: part.state.input, status: part.state.status } }`

#### Scenario: ToolPart error maps to tool_result with error
- **WHEN** the SDK emits `message.part.updated` with `part.type = "tool"` and `part.state.status = "error"`
- **THEN** the backend SHALL emit `{ type: "tool_result", data: { toolName: part.tool, error: part.state.error, status: "error" } }`

#### Scenario: ReasoningPart maps to reasoning_delta
- **WHEN** the SDK emits `message.part.updated` with `part.type = "reasoning"`
- **THEN** the backend SHALL emit `{ type: "reasoning_delta", data: { text: part.text, time: part.time } }`

#### Scenario: StepStartPart maps to step_start
- **WHEN** the SDK emits `message.part.updated` with `part.type = "step-start"`
- **THEN** the backend SHALL emit `{ type: "step_start", data: { snapshot: part.snapshot } }`

#### Scenario: StepFinishPart maps to step_finish
- **WHEN** the SDK emits `message.part.updated` with `part.type = "step-finish"`
- **THEN** the backend SHALL emit `{ type: "step_finish", data: { reason: part.reason, cost: part.cost, tokens: part.tokens, snapshot: part.snapshot } }`

#### Scenario: FilePart maps to file_change
- **WHEN** the SDK emits `message.part.updated` with `part.type = "file"`
- **THEN** the backend SHALL emit `{ type: "file_change", data: { mime: part.mime, filename: part.filename, url: part.url, source: part.source } }`

#### Scenario: SubtaskPart maps to subtask_start
- **WHEN** the SDK emits `message.part.updated` with `part.type = "subtask"`
- **THEN** the backend SHALL emit `{ type: "subtask_start", data: { prompt: part.prompt, agent: part.agent, model: part.model, command: part.command } }`

#### Scenario: AgentPart maps to agent_switch
- **WHEN** the SDK emits `message.part.updated` with `part.type = "agent"`
- **THEN** the backend SHALL emit `{ type: "agent_switch", data: { name: part.name, source: part.source } }`

#### Scenario: RetryPart maps to session_updated retry status
- **WHEN** the SDK emits `message.part.updated` with `part.type = "retry"`
- **THEN** the backend SHALL emit `{ type: "session_updated", data: { status: "retry", attempt: part.attempt, error: part.error } }`

#### Scenario: CompactionPart maps to context_compaction
- **WHEN** the SDK emits `message.part.updated` with `part.type = "compaction"`
- **THEN** the backend SHALL emit `{ type: "context_compaction", data: { auto: part.auto, overflow: part.overflow } }`

#### Scenario: TextPart is skipped
- **WHEN** the SDK emits `message.part.updated` with `part.type = "text"`
- **THEN** the backend SHALL NOT emit any event (text content is already delivered via `message.part.delta`)

### Requirement: Backend SHALL extend session_updated with full session object
When the SDK emits `session.updated`, the backend SHALL emit a `session_updated` event that includes the full Session object in addition to any status information.

#### Scenario: session.updated carries session object
- **WHEN** the SDK emits an SSE event with `event: "session.updated"`
- **THEN** the backend SHALL emit `{ type: "session_updated", data: { session: <Session object> } }`
- **AND** if a `session.status` event was also processed, the `status` field SHALL be preserved alongside `session`

### Requirement: Backend SHALL map session.diff to session_diff event
The backend SHALL map the SDK `session.diff` event to a new `session_diff` BFF SSE event, carrying file diff information for code change visualization.

#### Scenario: session.diff emits file diffs
- **WHEN** the SDK emits an SSE event with `event: "session.diff"`
- **THEN** the backend SHALL emit `{ type: "session_diff", data: { diff: <Array<SnapshotFileDiff>> } }` to the frontend

#### Scenario: session.diff contains multiple files
- **WHEN** the SDK emits `session.diff` with `data.properties.diff` containing multiple file entries
- **THEN** the backend SHALL pass the complete diff array as `data.diff` without filtering

### Requirement: Frontend SSEEventType SHALL include all new event types
The `SSEEventType` union in both backend (`src/server/src/types/index.ts`) and frontend (`src/app/api/client.ts`) SHALL be extended to include all new event types.

#### Scenario: Backend SSEEventType includes new types
- **WHEN** the backend types are updated
- **THEN** `SSEEventType` SHALL include: `"message_completed"`, `"reasoning_delta"`, `"step_start"`, `"step_finish"`, `"file_change"`, `"subtask_start"`, `"agent_switch"`, `"context_compaction"`, `"session_diff"`

#### Scenario: Frontend SSEEventType matches backend
- **WHEN** the frontend types are updated
- **THEN** the frontend `SSEEventType` SHALL be identical to the backend `SSEEventType`
