## ADDED Requirements

### Requirement: IME candidate confirmation SHALL NOT submit chat input
The chat composer SHALL NOT submit a message when Enter is being used to confirm or commit an active IME candidate.

#### Scenario: Enter confirms an IME candidate
- **WHEN** the user is composing text with an IME in the chat input
- **AND** the user presses Enter to confirm the current candidate
- **THEN** the system SHALL keep the text in the input
- **AND** the system SHALL NOT submit the message

#### Scenario: Composition end fires before confirmation Enter
- **WHEN** the browser emits `compositionend` before the Enter key event that confirms the candidate
- **THEN** the system SHALL still treat that Enter as composition confirmation
- **AND** the system SHALL NOT submit the message

### Requirement: Normal send behavior SHALL remain available after composition settles
The chat composer SHALL continue to support normal send behavior once IME composition confirmation has completed.

#### Scenario: Enter sends after composition is complete
- **WHEN** the user has finished IME composition
- **AND** the confirmation Enter has already been consumed without sending
- **AND** the input contains a non-empty message
- **WHEN** the user presses Enter again without `Shift`
- **THEN** the system SHALL submit the message

#### Scenario: Shift+Enter inserts newline
- **WHEN** the user presses `Shift+Enter` in the chat input
- **THEN** the system SHALL insert a newline
- **AND** the system SHALL NOT submit the message
