## ADDED Requirements

### Requirement: 停止后消息显示已停止状态
When user clicks stop button during message generation, the in-progress message SHALL show a stopped indicator without rendering new content.

#### Scenario: User clicks stop button
- **WHEN** user clicks "停止" button
- **AND** isGenerating is true
- **THEN** isStoppingRef.current SHALL be set to true
- **AND** all subsequent message_delta events SHALL be ignored
- **AND** the in-progress message SHALL be marked with stoppedAt timestamp

#### Scenario: Message delta after stop
- **WHEN** message_delta event is received
- **AND** isStoppingRef.current is true
- **THEN** the delta SHALL NOT be appended to message content
- **AND** the existing partial content SHALL remain unchanged

#### Scenario: New message after stop
- **WHEN** user sends a new message
- **AND** previous generation was stopped
- **THEN** isStoppingRef.current SHALL be reset to false
- **AND** the new message generation SHALL proceed normally

### Requirement: 停止消息显示已停止标签
The message that was stopped SHALL display a visual indicator showing it was stopped by user.

#### Scenario: Render stopped message
- **WHEN** message has stoppedAt timestamp set
- **THEN** the message bubble SHALL display "(已停止)" label
- **AND** the label SHALL be clearly visible
- **AND** the label color SHALL be orange/warning color

#### Scenario: Stopped message content unchanged
- **WHEN** message has stoppedAt timestamp set
- **THEN** no new content SHALL be appended after stoppedAt
- **AND** the partial content at stop time SHALL be preserved