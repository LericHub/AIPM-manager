## ADDED Requirements

### Requirement: 工具调用列表不自动展开
Tool calls list SHALL NOT automatically expand when tool_call or tool_result events occur.

#### Scenario: Tool call event received
- **WHEN** tool_call event is received
- **THEN** toolCallsCollapsed SHALL remain unchanged
- **AND** the list SHALL stay in its previous state

#### Scenario: Tool result received
- **WHEN** tool_result event is received
- **THEN** toolCallsCollapsed SHALL remain unchanged
- **AND** the list SHALL stay in its previous state

#### Scenario: User manually toggles
- **WHEN** user clicks expand/collapse button
- **THEN** toolCallsCollapsed SHALL toggle
- **AND** the new state SHALL persist for subsequent events