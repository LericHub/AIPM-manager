## ADDED Requirements

### Requirement: 新消息自动滚动到底部
When a new message is added to the chat, the system SHALL automatically scroll to show the latest message.

#### Scenario: User message added
- **WHEN** user sends a new message
- **THEN** the message list SHALL scroll to show the new message
- **AND** the scroll SHALL be smooth

#### Scenario: AI message streaming
- **WHEN** AI message content is being generated
- **AND** new content delta arrives
- **THEN** the message list SHALL scroll to show the latest content
- **AND** the scroll SHALL be smooth

### Requirement: 工具调用自动滚动
When a tool call or tool result event occurs, the system SHALL scroll to make it visible.

#### Scenario: Tool call event
- **WHEN** tool_call event is received
- **THEN** the message list SHALL scroll to show the current AI message
- **AND** the tool call indicator SHALL be visible

#### Scenario: Tool result event
- **WHEN** tool_result event is received
- **THEN** the message list SHALL scroll to show the current AI message

### Requirement: 滚动行为 smoothness
Auto-scroll SHALL use smooth animation for better user experience.

#### Scenario: Auto-scroll triggered
- **WHEN** auto-scroll is triggered
- **THEN** the scroll animation SHALL be "smooth"
- **AND** scrolling to "end" position (scrolling to the bottom)