## Why

AIChat 对话页面在之前的修复后仍有三个交互问题影响用户体验：

1. **工具调用自动展开**：每次 tool_call/tool_result 事件时强制展开工具列表，用户无法保持收起状态
2. **输入法联想时回车仍发送**：Safari 等浏览器的 compositionend 事件在 keydown 之前触发，导致状态过早在发送判断时被清除
3. **缺少自动滚动**：新消息或工具调用后不会自动滚动到底部，用户需要手动滚动

这些问题在上次 commit 后用户实际使用中暴露，需要进一步修复。

## What Changes

### 1. 移除工具调用自动展开逻辑
- 删除 line 327 的 `setToolCallsCollapsed(false)`
- 删除 line 355 的 `setToolCallsCollapsed(false)`
- 用户点击按钮手动控制展开/收起状态

### 2. 修复输入法跨浏览器兼容
- 使用 setTimeout 延迟清除 isComposing 状态（解决 Safari 问题）
- 在 compositionend 中延迟 0ms 后设置 isComposing = false

### 3. 添加自动滚动功能
- 给消息列表容器添加 ref
- 在新消息、工具调用完成时自动滚动到底部
- 使用 scrollIntoView API

## Capabilities

### New Capabilities
- `tool-call-toggle-control`: 工具调用列表完全由用户手动控制展开/收起
- `ime-composition-fix`: 跨浏览器输入法 composition 状态修复
- `auto-scroll-message`: 消息列表自动滚动到底部

### Modified Capabilities
- (无现有能力修改)

## Impact

- **文件修改**：`src/app/pages/AIChat.tsx`
- **状态管理**：messageListRef、isComposing 行为微调
- **无 API 变更**
- **无 breaking change**