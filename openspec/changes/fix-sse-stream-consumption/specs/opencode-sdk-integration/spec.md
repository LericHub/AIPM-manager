## ADDED Requirements

### Requirement: OpenCode client instances MUST be cached per project path
The system SHALL maintain a Map of client instances keyed by project path. Each unique projectPath SHALL create exactly one client instance.

#### Scenario: First request for a project path
- **WHEN** `getClient` is called with a projectPath not in the cache
- **THEN** system creates a new `createOpencodeClient` with that projectPath
- **AND** system stores it in the clients Map
- **AND** system returns the new client

#### Scenario: Subsequent request for same project path
- **WHEN** `getClient` is called with a projectPath already in the cache
- **THEN** system returns the cached client instance
- **AND** system does NOT create a new client

### Requirement: prompt MUST NOT use a 3-second timeout
The system SHALL call `client.session.prompt()` without a short timeout. The prompt call is asynchronous and AI responses are delivered via SSE events.

#### Scenario: Prompt call succeeds
- **WHEN** `openCodeService.prompt` is called
- **THEN** system calls `client.session.prompt()` without a timeout
- **AND** system awaits the prompt call to complete
- **AND** system does NOT fall back to mock response

#### Scenario: Prompt call fails
- **WHEN** `client.session.prompt()` throws an error
- **THEN** system logs the error
- **AND** system emits a `session_updated { status: "idle" }` event
- **AND** system emits an `error` event with the error message

### Requirement: System MUST NOT generate fallback session IDs
The system SHALL NOT create fake session IDs (e.g., `fallback-session-*`). If SDK calls fail, the system SHALL throw an error rather than generate an ID that does not exist on the OpenCode server.

#### Scenario: Session creation fails
- **WHEN** `client.session.create()` throws an error
- **THEN** system throws the error to the caller
- **AND** system does NOT create a `fallback-session-*` ID

#### Scenario: Subscribe with no opencodeSessionId
- **WHEN** `subscribeToSessionEvents` is called for a session with no opencodeSessionId
- **THEN** system attempts to create an OpenCode session via SDK
- **AND** if creation fails, system throws the error
- **AND** system does NOT assign a fallback ID to the session

## MODIFIED Requirements

### Requirement: translateAndEmitEvent MUST use SSE event name for type detection
The system SHALL determine the event type primarily from the SSE `event` field (event name), not from `sdkEvent.type`. The `onSseEvent` callback provides `{ data, event, id, retry }` where `event` is the SSE event name.

#### Scenario: Event with known SSE event name
- **WHEN** `translateAndEmitEvent` receives an event with `event: "message.part.delta"`
- **THEN** system translates it to `message_delta` with `delta` from `data`
- **AND** system emits the translated event to listeners

#### Scenario: Event with SSE event name "session.idle"
- **WHEN** `translateAndEmitEvent` receives an event with `event: "session.idle"`
- **THEN** system translates it to `session_updated` with `status: "idle"`
- **AND** system emits the translated event to listeners

#### Scenario: Event with SSE event name "session.active"
- **WHEN** `translateAndEmitEvent` receives an event with `event: "session.active"`
- **THEN** system translates it to `session_updated` with `status: "running"`
- **AND** system emits the translated event to listeners

## REMOVED Requirements

### Requirement: Mock response simulation
**Reason**: Real SSE events will flow after fixing stream consumption; mock is no longer needed.
**Migration**: Remove `simulateResponse` method and all references to it.
