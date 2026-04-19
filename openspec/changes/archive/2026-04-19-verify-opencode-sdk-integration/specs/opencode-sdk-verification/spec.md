## ADDED Requirements

### Requirement: SDK API 验证
系统 SHALL 验证 OpenCode SDK 的正确 API 用法。

#### Scenario: 使用 client.session 而非 client.session2
- **WHEN** 代码调用 OpenCode SDK 的 session API
- **THEN** 使用 `client.session` 而非 `client.session2`

### Requirement: SDK 使用模式决策记录
系统 SHALL 记录 SDK 使用模式的决策。

#### Scenario: 验证阶段使用 createOpencodeClient
- **WHEN** 在开发/验证阶段使用 SDK
- **THEN** 使用 `createOpencodeClient()` 模式

#### Scenario: 生产环境使用 createOpencode
- **WHEN** 在生产环境使用 SDK
- **THEN** 使用 `createOpencode()` 模式

### Requirement: 最小测试脚本
系统 SHALL 提供最小测试脚本验证 SDK 接入。

#### Scenario: 测试脚本创建临时目录
- **WHEN** 运行测试脚本
- **THEN** 在系统临时目录创建测试文件夹

#### Scenario: 测试脚本创建 client
- **WHEN** 运行测试脚本
- **THEN** 成功创建 OpenCode client

#### Scenario: 测试脚本创建 session
- **WHEN** 运行测试脚本
- **THEN** 成功创建 session 并获得有效 session ID

#### Scenario: 测试脚本发送 hello 消息
- **WHEN** 运行测试脚本
- **THEN** 成功发送 "hello" 消息
