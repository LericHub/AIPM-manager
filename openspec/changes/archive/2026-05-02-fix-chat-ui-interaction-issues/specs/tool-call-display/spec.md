## ADDED Requirements

### Requirement: 工具调用紧邻消息气泡展示
Tool calls SHALL be displayed immediately below the associated AI message bubble, not in a separate list.

#### Scenario: Tool call during generation
- **WHEN** tool_call event is received during AI message generation
- **THEN** the tool call indicator SHALL appear below the current AI message bubble
- **AND** the indicator SHALL be visually connected to the message

#### Scenario: Multiple tool calls
- **WHEN** multiple tool calls occur for one message
- **AND** toolCallsCollapsed is true
- **THEN** only the most recent tool call SHALL be visible
- **AND** a count indicator SHALL show "+N more" if there are additional calls

### Requirement: 工具调用样式弱化
Tool call indicators SHALL use muted styling that does not compete with message content.

#### Scenario: Tool call styling
- **WHEN** tool call indicator is rendered
- **THEN** text color SHALL be gray (#999999)
- **AND** font size SHALL be smaller (12px)
- **AND** tag colors SHALL be muted

### Requirement: 工具调用默认折叠
Tool call list SHALL be collapsed by default, showing only the latest tool call.

#### Scenario: Initial tool call display
- **WHEN** toolCallsCollapsed is true (default)
- **AND** there are tool calls
- **THEN** only the most recent tool call SHALL be visible
- **AND** user can expand to see all calls

#### Scenario: Auto collapse after 3 seconds
- **WHEN** tool call is displayed
- **THEN** the tool call list SHALL auto-collapse after 3 seconds
- **AND** only a summary indicator SHALL remain visible

### Requirement: 工具调用展开/折叠
User SHALL be able to manually expand and collapse tool call details.

#### Scenario: User expands tool calls
- **WHEN** user clicks expand button
- **THEN** all tool calls SHALL be visible
- **AND** button text changes to "收起"

#### Scenario: User collapses tool calls
- **WHEN** user clicks collapse button
- **THEN** only the latest tool call SHALL be visible
- **AND** button text changes to "展开 (+N)"