## Why

当前 `translateAndEmitEvent` 中 `session.status` 事件的匹配条件是 `"status"`，但 OpenCode SDK 实际发出的事件名是 `"session.status"`（带点号前缀），导致会话状态事件**永远无法匹配**，前端 `isGenerating` 状态可能卡死。此外，`message.updated`、`message.part.updated`、`session.updated`、`session.diff` 四个高价值事件完全没有映射，导致工具结果、推理过程、步骤进度、代码变更 diff 等信息全部丢失。

## What Changes

- 修复 `session.status` 事件匹配（当前匹配 `"status"`，应匹配 `"session.status"`）
- 新增 `message.updated` → `message_completed` 映射，携带完整消息对象，提供消息终态校验
- 新增 `message.part.updated` → 多路分发，根据 Part 类型映射到 `tool_call`、`tool_result`、`reasoning_delta`、`step_start`、`step_finish`、`file_change` 等前端事件
- 新增 `session.updated` → `session_updated` 映射，携带完整 session 对象（含 metadata/config）
- 新增 `session.diff` → `session_diff` 映射，携带文件变更 diff 信息，支持代码变更可视化
- 移除无效的 `"status"` 和 `"session.active"` 匹配分支（SDK 不会发出这些事件名）

## Capabilities

### New Capabilities

- `sdk-event-mapping-v2`: 完善 SDK 事件到 BFF SSE 事件的映射，覆盖所有关键 SDK 事件类型，支持消息终态、工具调用结果、推理过程、步骤进度、代码 diff 等前端展示能力

### Modified Capabilities

- `sse-stream-consumption`: 事件映射范围扩大，现有 `message_delta`、`session_updated`、`tool_call`、`tool_result` 继续保留，新增事件不破坏现有行为

## Impact

- 后端服务层（`src/server/src/services/opencode.ts`）：`translateAndEmitEvent` 方法大量修改
- 后端类型定义（`src/server/src/types/index.ts`）：SSEEventType 新增事件类型，`SSEEvent.data` 结构扩展
- 前端事件处理（`src/app/pages/AIChat.tsx`）：新增对 `message_completed`、`reasoning_delta`、`step_start`、`step_finish`、`file_change`、`session_diff` 的处理
- 前端类型定义（`src/app/api/client.ts`）：SSEEventType 同步扩展
- 对现有 `message_delta`、`session_updated` 等事件**无破坏性变更**
