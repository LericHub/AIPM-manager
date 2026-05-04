## 1. 工具调用控制修复

- [x] 1.1 删除 line 327 的 `setToolCallsCollapsed(false)` (tool_call 事件处理)
- [x] 1.2 删除 line 355 的 `setToolCallsCollapsed(false)` (tool_result 事件处理)

## 2. 输入法兼容性修复

- [x] 2.1 修改 handleCompositionEnd 使用 setTimeout 延迟清除 isComposing
- [x] 2.2 验证跨浏览器兼容性（Safari 和 Chrome）

## 3. 自动滚动功能

- [x] 3.1 添加 messageListRef 用于消息列表容器
- [x] 3.2 实现 scrollToBottom 函数使用 scrollIntoView
- [x] 3.3 在 tool_call / tool_result 事件后调用 scrollToBottom
- [x] 3.4 在 handleSend 中添加滚动触发

## 4. 测试验证

- [x] 4.1 测试工具调用列表不自动展开
- [x] 4.2 测试输入法联想后回车不发送
- [x] 4.3 测试新消息自动滚动到底部
