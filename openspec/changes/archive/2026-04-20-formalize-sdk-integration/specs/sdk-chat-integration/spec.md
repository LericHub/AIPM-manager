## ADDED Requirements

### Requirement: User can send chat messages to AI assistant
The system SHALL allow users to send text messages to the AI assistant through the chat interface.

#### Scenario: Successful message sending
- **WHEN** user types a message in the input field and presses Enter or clicks Send
- **THEN** the message is displayed in the chat interface immediately
- **AND** the message is sent to the backend API
- **AND** the backend forwards the message to the OpenCode SDK
- **AND** the message is persisted in the database

#### Scenario: Empty message not sent
- **WHEN** user tries to send an empty or whitespace-only message
- **THEN** no message is sent
- **AND** no API call is made

---

### Requirement: User can receive AI assistant responses
The system SHALL display AI assistant responses in the chat interface.

#### Scenario: Receive complete AI response
- **WHEN** AI assistant finishes generating a response
- **THEN** the complete response is displayed as an assistant message in the chat
- **AND** the response is persisted in the database

---

### Requirement: User can abort ongoing AI generation
The system SHALL allow users to abort an ongoing AI response generation.

#### Scenario: Successful abort
- **WHEN** AI is currently generating a response
- **AND** user clicks the Stop button
- **THEN** the generation is aborted immediately
- **AND** the AI stops generating further content
- **AND** the chat interface returns to idle state

#### Scenario: Stop button not shown when idle
- **WHEN** no AI generation is in progress
- **THEN** the Stop button is not visible

---

### Requirement: User can create new chat sessions
The system SHALL allow users to create new chat sessions within a project.

#### Scenario: Create new session
- **WHEN** user clicks "New Session" button
- **THEN** a new session is created via the backend API
- **AND** an OpenCode session is created via the SDK
- **AND** the new session becomes the active session
- **AND** the chat interface is cleared for the new session

---

### Requirement: User can switch between chat sessions
The system SHALL allow users to switch between different chat sessions.

#### Scenario: Switch to existing session
- **WHEN** user clicks on a different session in the session list
- **THEN** the chat interface loads messages from the selected session
- **AND** the selected session becomes the active session
- **AND** any ongoing generation in the previous session is aborted

---

### Requirement: System shows loading states appropriately
The system SHALL display appropriate loading states during async operations.

#### Scenario: Show loading during message sending
- **WHEN** user sends a message
- **THEN** the input field is disabled until the message is processed
- **AND** a loading indicator is shown

#### Scenario: Show AI is thinking
- **WHEN** AI is generating a response
- **THEN** a "thinking" indicator is displayed
- **AND** the Stop button becomes available
