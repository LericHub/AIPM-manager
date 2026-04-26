
## ADDED Requirements

### Requirement: User can view available AI models
系统 SHALL 展示所有可用的 AI 模型列表，按服务商分组。

#### Scenario: Load models on page entry
- **WHEN** 用户进入 AI 聊天页面
- **THEN** 系统自动加载并缓存可用模型列表

#### Scenario: Display model options
- **WHEN** 用户点击模型选择下拉框
- **THEN** 系统显示所有可用模型，包含模型名称和所属服务商

---

### Requirement: User can select an AI model for the session
用户 SHALL 能够为当前会话选择一个 AI 模型。

#### Scenario: Select model from dropdown
- **WHEN** 用户从下拉框中选择一个模型
- **THEN** 系统更新当前选中状态
- **AND** 系统调用 API 将选择保存到会话中

#### Scenario: Show selected model
- **WHEN** 用户已选择一个模型
- **THEN** 下拉框显示当前选中的模型名称

---

### Requirement: Model selection persists across sessions
系统 SHALL 将会话的模型选择保存到数据库，下次进入时自动恢复。

#### Scenario: Load saved model on session entry
- **WHEN** 用户进入一个已有模型设置的会话
- **THEN** 系统自动加载并显示该会话之前选择的模型

#### Scenario: Fallback to default when no model set
- **WHEN** 用户进入一个没有模型设置的会话
- **THEN** 系统自动选择并使用默认模型

---

### Requirement: Handle invalid or missing models gracefully
系统 SHALL 优雅处理模型不存在或无效的情况。

#### Scenario: Selected model no longer exists
- **WHEN** 用户进入会话，之前选择的模型已不在可用列表中
- **THEN** 系统自动回退到该服务商的第一个可用模型或默认模型
- **AND** 系统保存新的选择到会话

#### Scenario: Invalid model error on send
- **WHEN** 用户使用无效模型发送消息导致后端错误
- **THEN** 系统显示友好的错误提示
- **AND** 允许用户重新选择模型

---

### Requirement: Input area layout matches design
系统 SHALL 按照设计稿调整输入框的布局。

#### Scenario: Show model selector and button in one row
- **WHEN** 用户查看输入区域
- **THEN** 模型选择下拉框显示在左侧
- **AND** "压缩上下文"按钮显示在右侧
- **AND** 两者在同一行的操作栏中

#### Scenario: Action bar styling
- **WHEN** 用户查看输入区域
- **THEN** 操作栏有浅灰色背景
- **AND** 操作栏位于 Sender 输入框下方

