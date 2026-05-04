## ADDED Requirements

### Requirement: SDK SSE stream MUST be iterated to establish connection
The system SHALL iterate the AsyncGenerator stream returned by `client.event.subscribe()` to establish the SSE connection. The stream MUST be consumed via `for await` loop; merely creating the stream without iteration SHALL NOT establish any network connection.

#### Scenario: SSE stream is iterated upon subscription
- **WHEN** `subscribeToSession` is called with a valid ocSessionId
- **THEN** system calls `client.event.subscribe()` to obtain `{ stream }`
- **AND** system iterates the stream via `for await` to drive the generator
- **AND** the SSE connection to OpenCode server is established

#### Scenario: SSE stream iteration error is handled gracefully
- **WHEN** the `for await` loop throws an error (e.g., connection lost)
- **THEN** system logs the error with ocSessionId
- **AND** system does NOT crash the BFF server

### Requirement: SSE events MUST be processed via onSseEvent callback
The system SHALL use the `onSseEvent` callback to process incoming SSE events, preserving the full SSE protocol information including event name, event ID, and retry directive.

#### Scenario: onSseEvent receives complete SSE event metadata
- **WHEN** an SSE event arrives from OpenCode server
- **THEN** the `onSseEvent` callback is invoked with `{ data, event, id, retry }`
- **AND** system uses `event` (SSE event name) to determine the event type
- **AND** system uses `data` (parsed JSON payload) as the event content

#### Scenario: onSseEvent drives event translation
- **WHEN** `onSseEvent` fires with a known event name
- **THEN** system translates the event via `translateAndEmitEvent`
- **AND** the translated event is emitted to all registered listeners for the session

### Requirement: Unknown SSE event types MUST be logged but not crash
The system SHALL log a warning for SSE events with unrecognized event names without crashing or dropping the stream iteration loop.

#### Scenario: Unknown event type received
- **WHEN** an SSE event arrives with an event name not in the known mapping
- **THEN** system logs a warning with the event name and data
- **AND** the `for await` loop continues iterating
- **AND** no error is emitted to the frontend
