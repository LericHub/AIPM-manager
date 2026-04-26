## 1. 数据类型扩展

- [x] 1.1 扩展 ChatMessage 接口：添加 `type?: "user" | "assistant" | "system"` 字段
- [x] 1.2 扩展 ChatMessage 接口：添加 `systemType?: "context_compaction" | "stopped"` 字段
- [x] 1.3 扩展 ChatMessage 接口：添加 `stoppedAt?: string` 字段用于标记停止时间戳
- [x] 1.4 添加 ToolCallEvent 接口扩展：添加 `collapsed?: boolean` 字段

## 2. 输入法状态处理

- [x] 2.1 在 AIChat 组件中添加 `isComposing` 状态：`const [isComposing, setIsComposing] = useState(false)`
- [x] 2.2 添加隐藏 input 元素监听 compositionstart/compositionend 事件
- [x] 2.3 修改 handleSend 函数：当 isComposing 为 true 时阻止发送
- [x] 2.4 修改键盘事件处理：检查 composition 状态，保留 Shift+Enter 换行功能

## 3. 压缩上下文分隔符

- [x] 3.1 在 handleCompose 函数成功响应后，添加系统分隔符消息到 messages
- [x] 3.2 分隔符消息内容："⬆️ 以上为压缩后的历史对话"
- [x] 3.3 实现系统消息渲染：为 system role 消息添加特殊样式（灰色背景、居中文字、 muted 颜色）
- [x] 3.4 监听 context_compaction SSE 事件，同样添加分隔符消息

## 4. 停止拦截和状态显示

- [x] 4.1 确保 isStoppingRef 正确标记停止状态
- [x] 4.2 在 subscribeToSSE 的 message_delta 处理中检查 isStoppingRef
- [x] 4.3 当 isStoppingRef 为 true 时，忽略 message_delta 事件（不追加内容）
- [x] 4.4 在 session_updated 变为 idle 时，标记当前消息的 stoppedAt 时间戳
- [x] 4.5 渲染消息时检查 stoppedAt 字段，显示 "(已停止)" 标签
- [x] 4.6 在 handleSend 中清除 isStoppingRef，确保新消息不受影响

## 5. 工具调用展示优化

- [x] 5.1 将工具调用列表从独立展示改为在 AI 消息气泡下方紧邻展示
- [x] 5.2 修改工具调用样式：灰色字体 (#999999)、小字号 (12px)
- [x] 5.3 设置 toolCallsCollapsed 默认值为 true（默认折叠）
- [x] 5.4 实现只显示最新一条工具调用，其他折叠显示 "+N more"
- [x] 5.5 添加 setTimeout 在 3 秒后自动设置 toolCallsCollapsed 为 true
- [x] 5.6 保留展开/折叠按钮和交互逻辑

## 6. 测试验证

- [ ] 6.1 测试输入法：确保联想词选择时不发送消息
- [ ] 6.2 测试压缩：确认分隔符显示正确
- [ ] 6.3 测试停止：确认点击停止后新内容不渲染
- [ ] 6.4 测试停止标记：确认消息显示 "已停止" 标签
- [ ] 6.5 测试工具调用：确认样式、位置、折叠正确
