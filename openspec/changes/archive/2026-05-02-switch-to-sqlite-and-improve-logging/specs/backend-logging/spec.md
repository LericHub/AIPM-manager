## MODIFIED Requirements

### Requirement: Detailed Debug Logging
系统 SHALL 在关键业务路径输出详细的调试日志，包括消息传递、SSE 事件、OpenCode SDK 调用等。

#### Scenario: Message send operation logged
- **WHEN** 发送消息时
- **THEN** 日志记录 session ID、消息内容、opencodeSessionId

#### Scenario: SSE event received
- **WHEN** SSE 事件到达
- **THEN** 日志记录事件类型和数据内容

#### Scenario: OpenCode SDK calls logged
- **WHEN** 调用 OpenCode SDK 方法
- **THEN** 日志记录方法名、参数和返回结果

### Requirement: Auto-create opencodeSessionId
系统 SHALL 在需要时自动创建缺失的 opencodeSessionId。

#### Scenario: sendMessage creates opencodeSessionId if missing
- **WHEN** 调用 sendMessage 且 session 没有 opencodeSessionId
- **THEN** 自动创建一个 opencodeSessionId 并关联到 session

#### Scenario: subscribeToEvents creates opencodeSessionId if missing
- **WHEN** 调用 subscribeToSessionEvents 且 session 没有 opencodeSessionId
- **THEN** 自动创建一个 opencodeSessionId 并关联到 session
