## Context

当前 `opencode.ts` 中的 `OpenCodeService` 负责与 OpenCode SDK 交互，但存在多个层叠 bug 导致前端无法收到 AI 回复：

1. **致命 bug**：`client.event.subscribe()` 返回 `{ stream: AsyncGenerator }`，代码创建了 generator 但从未迭代它，导致 SSE 连接从未建立
2. 3 秒 prompt 超时 → LLM 还没响应就超时走 mock 分支
3. 单例 `this.client` 忽略不同 projectPath，后续项目全部使用第一个项目的 directory
4. fallback session ID（`fallback-session-${Date.now()}`）在 OpenCode 服务端不存在，后续 prompt 调用必然失败

SDK 的 SSE 实现细节（`serverSentEvents.gen.js`）：
- `onSseEvent` 回调收到 `{ data, event, id, retry }` 完整信息
- `stream` yield 只产出 `data`（丢失 SSE event name、Last-Event-ID、retry 指令）
- Generator 函数体是惰性的：直到 `stream.next()` 被调用，`fetch` 请求才发出

## Goals / Non-Goals

**Goals:**
- 让 SDK SSE 事件从 OpenCode 服务端完整传递到前端
- 保留 SSE event name、Last-Event-ID 等协议信息用于事件路由
- 修复 prompt 超时和 client 缓存策略
- 消除 fallback session ID 的级联失败

**Non-Goals:**
- 不修改前端代码（SSE 事件格式保持不变）
- 不重构整体架构（最小改动修复问题）
- 不实现 SSE 断线自动重连（当前 Express SSE 无此机制，后续可加）

## Decisions

### D1: 采用方案 A — `onSseEvent` + for-await 迭代

**选择**：同时使用 `onSseEvent` 回调和 `for await` 迭代 stream

**理由**：
- `onSseEvent` 提供完整 SSE 事件信息（`event` name、`id`、`retry`），方案 B（纯 for-await）丢失这些字段
- OpenCode 服务端通过 SSE `event:` 行区分事件类型（如 `message.part.delta`、`session.idle`），丢失后只能猜测 `data.type` 是否存在
- for-await 循环是"驱动器"，确保 generator 函数体执行、SSE 连接建立
- onSseEvent 是"处理器"，负责翻译事件并 emit 到前端

**替代方案**：方案 B（纯 for-await stream），更简洁但丢失 SSE event name 等元信息。如果确认 `data` 里总有 `type` 字段则可行，但这是依赖 SDK 内部实现细节的冒险假设。

**代码模式**：
```typescript
const { stream } = await client.event.subscribe(
  { directory: projectPath },
  {
    onSseEvent: (sdkEvent) => {
      this.translateAndEmitEvent(ocSessionId, sdkEvent);
    }
  }
);

// 驱动 generator — 必须迭代才能建立 SSE 连接
try {
  for await (const _ of stream) {
    // 事件已在 onSseEvent 中处理
  }
} catch (error) {
  logger.warn("[OpenCode] SSE stream ended or errored", { error, ocSessionId });
}
```

### D2: `translateAndEmitEvent` 适配新的事件格式

`onSseEvent` 回调的入参是 `{ data, event, id, retry }`，不同于之前假设的 `{ type, data/properties }`。需要调整翻译逻辑：

- 优先使用 `sdkEvent.event`（SSE event name）判断事件类型
- `sdkEvent.data` 是已解析的 JSON payload

**事件映射**（基于 OpenCode 协议）：
| SSE event name | 翻译为 | 说明 |
|---|---|---|
| `message.part.delta` | `message_delta` | 文本增量 |
| `message.part.create` | 可能需要处理 | 消息部分创建 |
| `session.idle` | `session_updated { status: "idle" }` | 会话空闲 |
| `session.active` | `session_updated { status: "running" }` | 会话运行中 |
| `tool.call` | `tool_call` | 工具调用 |

### D3: 移除 prompt 的 3 秒超时

**选择**：直接 `await client.session.prompt(...)` 不设超时

**理由**：
- `prompt` 只是发起请求，AI 回复通过 SSE 事件推送
- 超时后走 mock 是错误行为——掩盖了真实问题
- 如果 prompt 需要很长时间，可以后续加 `promptAsync`（SDK 支持）

### D4: 按 projectPath 缓存 client 实例

**选择**：`Map<projectPath, client>` 替代单例

```typescript
private clients: Map<string, ReturnType<typeof createOpencodeClient>> = new Map();

private getClient(projectPath: string) {
  if (!this.clients.has(projectPath)) {
    this.clients.set(projectPath, createOpencodeClient({
      baseUrl: "http://localhost:4096",
      directory: projectPath,
    }));
  }
  return this.clients.get(projectPath)!;
}
```

### D5: 移除 fallback session ID

**选择**：SDK 调用失败时抛出错误，不生成假 ID

**理由**：假 ID 在 OpenCode 服务端不存在，后续 prompt/subscribe 全部失败，产生更难调试的问题。不如直接报错让用户知道。

### D6: 移除 `simulateResponse` mock

**选择**：删除 `simulateResponse` 方法及其调用

**理由**：修复 SSE stream 消费后，真实事件会流转，mock 不再需要。

## Risks / Trade-offs

- **[stream 迭代阻塞]** → `for await` 在 `subscribeToSession` 中是异步的，不会阻塞主线程。但如果 SSE 连接断了，循环会退出，需要重新订阅。→ 缓解：在循环退出后清理 listener，前端可通过重连 SSE 端点触发重新订阅
- **[事件类型映射不完整]** → OpenCode 的事件类型可能比已知的更多，`translateAndEmitEvent` 的 else 分支需要打日志但不崩溃 → 缓解：已有 `logger.warn` 处理未知类型
- **[客户端缓存内存泄漏]** → 长期运行可能积累多个 client 实例 → 缓解：当前项目数量少，后续可加 LRU 或 TTL
- **[prompt 无超时可能卡住]** → 如果 OpenCode 服务端不响应，`await prompt()` 会永远挂起 → 缓解：Express 路由已有全局超时或可后续添加，但 3 秒绝对太短
