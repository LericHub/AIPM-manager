## 1. 修复 OpenCode client 缓存策略

- [x] 1.1 将 `opencode.ts` 中 `private client` 单例改为 `private clients: Map<string, ...>` 按 projectPath 缓存
- [x] 1.2 修改 `getClient(projectPath)` 方法：检查 Map 中是否存在，不存在则创建并缓存

## 2. 修复 SSE stream 消费（核心修复）

- [x] 2.1 重写 `subscribeToSession` 方法：调用 `client.event.subscribe()` 获取 `{ stream }`，传入 `onSseEvent` 回调
- [x] 2.2 在 `subscribeToSession` 中添加 `for await` 循环迭代 stream，驱动 generator 执行
- [x] 2.3 在 `for await` 循环外添加 try-catch，捕获连接断开等错误并打日志
- [x] 2.4 在 unsubscribe 函数中通过 AbortController 或关闭 stream 终止 SSE 连接

## 3. 重写 translateAndEmitEvent 适配 onSseEvent 格式

- [x] 3.1 修改 `translateAndEmitEvent` 入参：从 `(ocSessionId, sdkEvent)` 中使用 `sdkEvent.event`（SSE event name）判断事件类型，使用 `sdkEvent.data` 作为 payload
- [x] 3.2 实现事件名映射：`message.part.delta` → `message_delta`，`session.idle` → `session_updated { idle }`，`session.active` → `session_updated { running }`，`tool.call` → `tool_call`，`tool.result` → `tool_result`
- [x] 3.3 未知 event name 时打 warn 日志但不崩溃，不 emit 任何事件

## 4. 修复 prompt 超时和 fallback 逻辑

- [x] 4.1 移除 `prompt()` 中的 3 秒超时和 `Promise.race` 逻辑，直接 `await client.session.prompt()`
- [x] 4.2 prompt 失败时 emit `session_updated { status: "idle" }` 和 `error` 事件，不走 mock
- [x] 4.3 删除 `simulateResponse` 方法
- [x] 4.4 移除 `createSession` 中的 fallback session ID 逻辑，SDK 失败则抛错
- [x] 4.5 移除 `session.ts` 中 `subscribeToSessionEvents` 的 fallback session ID 生成逻辑
- [x] 4.6 移除 `session.ts` 中 `sendMessage` 的 fallback ocSessionId 生成逻辑
- [x] 4.7 修正 SDK `session.create()` 返回值解析，使用 `response.data.id` 作为真实 OpenCode session ID

## 5. 验证

- [x] 5.1 启动 BFF 服务，确认 OpenCode server 连接正常（代码编译通过）
- [x] 5.2 在前端发送消息，验证 SSE 事件流到达前端并渲染 AI 回复
- [x] 5.3 验证会话状态正确切换：发送时 running → 回复完成后 idle
