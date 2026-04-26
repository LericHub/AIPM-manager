## Why

AI Chat 对话页面存在多个交互体验问题，影响用户使用效率和体验：

1. **输入法联想误触发发送**：使用中文输入法时，选择联想词按回车会误触发发送消息
2. **上下文压缩无视觉提示**：点击压缩上下文后，消息列表中缺少分隔符，用户不知道发生了压缩
3. **停止功能无效**：点击停止按钮后，Agent 仍在继续输出，用户以为停止功能损坏
4. **停止状态无提示**：即使成功停止，消息气泡也没有显示已停止的提示
5. **工具调用展示混乱**：工具调用提示位置不当、样式高亮、与消息气泡分离

这些问题降低了用户对产品的信任度和使用效率。

## What Changes

### 1. 输入法状态处理
- 使用隐藏 input 监听 compositionstart/compositionend 事件
- 在输入法活跃期间禁用 Enter 键发送
- 保留 Shift+Enter 换行功能

### 2. 压缩上下文分隔符
- 扩展 ChatMessage 类型支持系统消息
- 在消息列表中添加压缩分隔符消息
- 使用醒目的视觉样式区分压缩边界

### 3. 前端停止拦截
- 使用 isStoppingRef 标记停止状态
- 在 subscribeToSSE 中拦截 message_delta 事件
- 停止后丢弃新内容，不渲染

### 4. 停止消息标记
- 扩展 ChatMessage 添加 stoppedAt 时间戳字段
- 渲染时检查 stoppedAt，显示"已停止"标签
- 停止按钮改为仅标记状态，不依赖后端 abort

### 5. 工具调用展示优化
- 工具调用移到对应 AI 消息气泡下方紧邻展示
- 使用灰色字体、小字号
- 默认折叠工具调用列表，只显示最新一条
- 3秒后自动折叠

## Capabilities

### New Capabilities
- `input-composition-handling`: 输入法composition状态处理，确保中文输入时不会误触发发送
- `context-compaction-divider`: 压缩上下文后在消息列表显示分隔符
- `stopped-message-indicator`: 停止后的消息显示已停止状态
- `tool-call-display`: 工具调用在消息气泡下方紧邻展示并默认折叠

### Modified Capabilities
- (无现有能力修改，都是新增交互)

## Impact

- **文件修改**：`src/app/pages/AIChat.tsx`, `src/app/api/client.ts`
- **状态管理**：Session 组件增加多个状态变量
- **无 API 变更**：后端接口不变
- **无 breaking change**：纯 UI 交互改进
- **依赖**：仅使用 antd 现有组件