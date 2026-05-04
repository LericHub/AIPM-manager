## Context

AIChat 对话页面当前存在 5 个交互体验问题，代码位于 `src/app/pages/AIChat.tsx`。这些问题涉及：

1. **Sender 组件无 composition 支持**：使用 @ant-design/x 的 Sender，输入法联想时不处理 composition 事件
2. **消息类型单一**：ChatMessage 只有 user/assistant 两种 role，无系统消息类型
3. **停止逻辑依赖后端**：前端使用 isStoppingRef，但后端 abort 可能无效（OpenCode SDK 已知问题）
4. **工具调用独立展示**：工具调用列表在所有消息下方，不在对应 AI 消息旁

当前代码结构核心部分：
- `Sender` 组件处理输入和发送 (line 874-880)
- `messages.map()` 渲染消息气泡 (line 745-808)
- `toolCalls` 独立渲染在消息下方 (line 811-855)
- `subscribeToSSE` 处理所有事件 (line 147-331)

## Goals / Non-Goals

**Goals:**
- 修复输入法联想误触发发送（问题1）
- 压缩上下文后显示分隔符（问题2）
- 点击停止后内容不再渲染，并显示停止状态（问题3、4）
- 工具调用紧邻消息气泡展示并默认折叠（问题5）

**Non-Goals:**
- 不修复后端 OpenCode SDK 的 abort 底层问题
- 不修改后端 API
- 不改变消息数据存储逻辑

## Decisions

### D1: 输入法处理 vs 换组件

**选择**: 使用隐藏 input 监听 composition事件，不替换 Sender

**理由**:
- 替换 Sender 需要重写发送按钮、loading状态等，影响大
- 隐藏 input 方案只需 10 行代码，影响最小
- Sender 的其他功能（placeholder、样式）保留

**替代方案**:
- 替换为 Input.TextArea：需要重写按钮、样式，影响 ~30 行

### D2: 停止逻辑依赖 vs 前端拦截

**选择**: 前端拦截 message_delta，不再依赖后端 abort

**理由**:
- OpenCode SDK abort 已知无效（GitHub Issue #16721）
- 前端拦截用户无感知，速度更快
- 后端 abort 仍调用（保持接口一致性），前端自己拦截

### D3: 系统消息类型扩展

**选择**: 扩展 role 为 "system"，新增 type 字段

**理由**:
- 最小改动：只在现有 role 基础上扩展
- 不影响现有 user/assistant 渲染逻辑
- 后端消息类型不变，前端做展示适配

### D4: stoppedAt 时间戳 vs boolean

**选择**: 使用 stoppedAt 时间戳而非 boolean

**理由**:
- boolean 只能表示"是否停止"
- 时间戳可扩展：未来可显示"在 X 秒时停止"
- 向后兼容

### D5: 工具调用展示位置

**选择**: 移到对应 AI 消息气泡内部/下方

**理由**:
- 与消息关联更清晰
- 用户知道工具调用属于哪个回复
- 保留展开/折叠功能

## Risks / Trade-offs

[Risk] 如果用户快速连续发送消息，stoppedRef 可能竞态
→ [Mitigation] handleSend 中清除 stoppedRef，确保新消息不受影响

[Risk] 压缩分隔符可能与消息混在一起难以区分
→ [Mitigation] 使用明显的背景色和边框区分

[Risk] 3秒自动折叠用户可能看不清工具调用
→ [Mitigation] 显式显示"还有 X 条"，用户可点击展开