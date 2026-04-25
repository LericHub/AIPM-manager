## ADDED Requirements

### Requirement: Fetch history from opencode SDK

The system SHALL fetch session messages directly from opencode SDK using `client.session.messages()` API instead of local database storage.

#### Scenario: Load history on page mount
- **WHEN** user navigates to chat page
- **THEN** system fetches messages from SDK and displays them

#### Scenario: No messages in session
- **WHEN** session has no messages
- **THEN** system displays empty chat with welcome message

#### Scenario: SDK fetch failure
- **WHEN** SDK messages API returns error
- **THEN** system displays error toast and shows empty chat

### Requirement: SDK messages mapped to ChatMessage format

The system SHALL map SDK message format to internal `ChatMessage` format.

#### Scenario: Map user message
- **WHEN** SDK returns message with role "user"
- **THEN** mapped message has role "user" and extracted text content

#### Scenario: Map assistant message
- **WHEN** SDK returns message with role "assistant"
- **THEN** mapped message has role "assistant" and extracted text content from parts

#### Scenario: Empty parts handling
- **WHEN** message has no text parts
- **THEN** mapped message has empty content string

### Requirement: Messages sorted by timestamp

The system SHALL return messages sorted in chronological order.

#### Scenario: Chronological order
- **WHEN** messages are fetched
- **THEN** messages are ordered by timestamp ascending (oldest first)