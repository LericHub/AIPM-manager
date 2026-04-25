## ADDED Requirements

### Requirement: System streams AI responses in real-time
The system SHALL stream AI assistant responses incrementally as they are generated, rather than waiting for the complete response.

#### Scenario: Display streaming response
- **WHEN** AI assistant is generating a response
- **THEN** response content is displayed incrementally as it arrives
- **AND** the user sees a "typing" effect as new content appears
- **AND** the message grows with each content delta

#### Scenario: Streaming completes normally
- **WHEN** AI assistant finishes generating the complete response
- **THEN** the streaming stops
- **AND** the complete message is visible
- **AND** the interface returns to idle state

---

### Requirement: System displays tool calls to user
The system SHALL display tool call events in the chat interface so users can see what actions the AI is performing.

#### Scenario: Show tool call in progress
- **WHEN** AI assistant makes a tool call
- **THEN** the tool name and input parameters are displayed in the chat
- **AND** a loading indicator shows the tool is executing

#### Scenario: Show tool call result
- **WHEN** a tool call completes
- **THEN** the tool's output/result is displayed
- **AND** the user can see what the tool returned

---

### Requirement: System maintains SSE connection
The system SHALL maintain a Server-Sent Events (SSE) connection to receive real-time events from the backend.

#### Scenario: Establish SSE connection on page load
- **WHEN** user opens the AIChat page
- **THEN** an SSE connection is established to the backend events endpoint
- **AND** the connection is maintained for the duration of the session

#### Scenario: Close SSE connection on page leave
- **WHEN** user navigates away from the AIChat page
- **THEN** the SSE connection is closed cleanly

#### Scenario: Handle SSE reconnection
- **WHEN** the SSE connection is unexpectedly disconnected
- **THEN** the system attempts to reconnect automatically
- **AND** the user is notified of the reconnection attempt

---

### Requirement: System updates session status in real-time
The system SHALL update the session status (running/idle) in real-time based on events.

#### Scenario: Status changes to running
- **WHEN** AI starts processing a message
- **THEN** the session status updates to "running"
- **AND** the UI reflects that AI is active

#### Scenario: Status changes to idle
- **WHEN** AI finishes processing and becomes idle
- **THEN** the session status updates to "idle"
- **AND** the UI reflects that AI is available for new messages
