## Why

前端发送消息后无法收到 OpenCode 返回的 AI 回复。根因是 `opencode.ts` 中调用 `client.event.subscribe()` 返回的 `ServerSentEventsResult` 包含一个 `AsyncGenerator` stream，但该 stream 从未被迭代消费。JavaScript 的 AsyncGenerator 是惰性的——无人迭代则函数体不执行，SSE 连接不建立，`onSseEvent` 回调永不触发。此外还叠加了 3 秒 prompt 超时过短、单例 client 忽略不同 projectPath、fallback session ID 级联失败等问题。

## What Changes

- **修复 SSE stream 消费**：在 `subscribeToSession` 中迭代 SDK 返回的 AsyncGenerator，使 SSE 连接真正建立、事件真正流转
- **改用方案 A**（`onSseEvent` + for-await）：保留 SSE event name / Last-Event-ID / retry 等完整信息，避免信息丢失
- **移除 3 秒 prompt 超时**：`session.prompt` 本身是异步的，无需同步等待其完成，事件通过 SSE 推送
- **修复单例 client 问题**：按 projectPath 缓存多个 client 实例
- **移除 fallback session ID**：不再生成假 ID，SDK 调用失败则明确报错

## Capabilities

### New Capabilities

- `sse-stream-consumption`: 修复 SDK SSE stream 的正确消费方式，确保事件从 OpenCode 服务端完整传递到前端

### Modified Capabilities

- `opencode-sdk-integration`: 修复 prompt 超时策略、client 缓存策略、fallback session ID 策略

## Impact

- 后端服务层：`src/server/src/services/opencode.ts`（主要修改）
- 后端服务层：`src/server/src/services/session.ts`（移除 fallback 逻辑）
- 前端无需修改（SSE 事件格式不变）
