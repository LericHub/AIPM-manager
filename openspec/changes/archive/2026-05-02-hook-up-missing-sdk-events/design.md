## Context

当前 `translateAndEmitEvent`（`src/server/src/services/opencode.ts:193-253`）负责将 OpenCode SDK 的 SSE 事件翻译为 BFF 内部 SSE 事件，再转发给前端。现有实现存在两个问题：

1. **事件名不匹配**：`session.status` 的匹配条件是 `"status"`，但 SDK 实际发出的 `event` 字段是 `"session.status"`（带点号），导致该分支永远无法命中。
2. **四个高价值事件未映射**：`message.updated`、`message.part.updated`、`session.updated`、`session.diff` 全部掉进 `else` 分支被 `logger.warn` 丢弃。

前端 `SSEEventType`（`src/server/src/types/index.ts:29-34`）目前只定义了 5 种事件，需要同步扩展。

## Goals / Non-Goals

**Goals:**
- 修复 `session.status` 事件匹配，使前端 `isGenerating` 状态能正确响应会话 busy/idle/retry
- 将 `message.updated` 映射为 `message_completed`，提供消息终态校验与完整消息对象
- 将 `message.part.updated` 按 Part 类型多路分发，覆盖工具调用、推理过程、步骤进度、文件变更等场景
- 将 `session.updated` 映射为 `session_updated`（扩展现有事件，携带完整 session 对象）
- 将 `session.diff` 映射为新增的 `session_diff` 事件，携带文件变更 diff

**Non-Goals:**
- 不修改前端 UI 组件的具体渲染逻辑（这是后续工作）
- 不对接 `session.deleted`、`message.removed`、`session.compacted` 等其他 SDK 事件
- 不改变现有 `message_delta`、`tool_call`、`tool_result` 的映射逻辑（继续保留）

## Decisions

### Decision 1: `session.status` 修复方式

**选择**：将匹配条件从 `"status"` 改为 `"session.status"`，并按 `SessionStatus.type` 映射为 `session_updated` 的 `status` 字段。

**有理**：SDK 类型定义 `EventSessionStatus.type = "session.status"`，`event` 字段就是 `"session.status"`。`SessionStatus` 有三种取值：`idle`、`busy`、`retry`，分别对应前端不同的处理：
- `busy` → `status: "running"`
- `idle` → `status: "idle"`
- `retry` → `status: "retry"`，并携带 `attempt`、`message`、`next` 信息

**备选方案**：保留 `"status"` 作为兼容，同时添加 `"session.status"`。但 SDK 不会发出 `"status"`，保留只会增加死代码。

### Decision 2: `message.updated` → `message_completed`

**选择**：新增 `message_completed` 事件，携带完整 `Message` 对象（`role`、`content`、`metadata` 等）。

**有理**：当前仅靠 `message.part.delta` 增量拼接消息内容，没有终态校验点。如果 delta 事件丢失，消息内容就不完整且无法恢复。`message.updated` 在消息完成（或更新）时发出，携带完整消息，是天然的内容校验与补全点。

**前端处理建议**：收到 `message_completed` 后，用 `data.message` 完整替换/更新对应消息，而非继续拼接 delta。

### Decision 3: `message.part.updated` 多路分发策略

**选择**：根据 `Part.type` 分发到不同的 BFF SSE 事件：

| Part.type | BFF SSE 事件 | 携带数据 |
|---|---|---|
| `tool`（state.status=completed） | `tool_result` | `toolName`, `output`, `time` |
| `tool`（state.status=pending/running） | `tool_call` | `toolName`, `input`, `status` |
| `tool`（state.status=error） | `tool_result`（带 error） | `toolName`, `error` |
| `reasoning` | `reasoning_delta` | `text`, `time` |
| `step-start` | `step_start` | `snapshot` |
| `step-finish` | `step_finish` | `reason`, `cost`, `tokens`, `snapshot` |
| `file` | `file_change` | `mime`, `filename`, `url`, `source` |
| `patch` | `session_diff`（单文件级） | `hash`, `files` |
| `snapshot` | （暂不处理） | — |
| `subtask` | `subtask_start` | `prompt`, `agent`, `model` |
| `agent` | `agent_switch` | `name` |
| `retry` | `session_updated`（status: retry） | `attempt`, `error` |
| `compaction` | `context_compaction` | `auto`, `overflow` |
| `text` | （跳过，已有 message.part.delta） | — |

**有理**：`message.part.updated` 是各类 Part 的"完成态"通知，每种 Part 代表不同的语义。统一发一个事件会让前端处理逻辑臃肿，按类型分发更清晰。

**备选方案**：统一发一个 `part_updated` 事件，让前端自己判断 `Part.type`。选择否决：前端已按事件类型分发，增加新事件类型更符合现有架构。

### Decision 4: `session.updated` 扩展现有 `session_updated` 事件

**选择**：复用 `session_updated` 事件类型，在 `data` 中增加 `session` 字段携带完整 Session 对象。

**有理**：现有前端已在 `session_updated` 上监听 `status` 变化，直接加字段是向后兼容的（`session` 字段不存在时前端忽略即可）。不需要新增事件类型。

**数据结构**：
```typescript
// session_updated 的 data 变为：
{
  status?: "running" | "idle" | "retry",  // 来自 session.status
  session?: Session  // 来自 session.updated，新增
}
```

### Decision 5: `session.diff` → `session_diff`

**选择**：新增 `session_diff` 事件，携带 `diff: Array<SnapshotFileDiff>`。

**有理**：`session.diff` 是代码变更可视化的核心数据源。单独的事件类型让前端可以独立监听和处理，不影响其他事件流。

## Risks / Trade-offs

- **[事件风暴]** `message.part.updated` 可能在一次 AI 响应中触发数十次（每种 Part 完成一次）。→ 前端需做好去重和批量处理，后端不做节流（保持事件原样转发）。
- **[前端事件类型膨胀]** 新增 `reasoning_delta`、`step_start`、`step_finish`、`file_change`、`subtask_start`、`agent_switch`、`context_compaction`、`session_diff`、`message_completed` 共 9 种事件类型。→ 前端可以渐进支持，不支持的事件类型静默忽略即可（EventSource onmessage 本身不会报错）。
- **[session.updated 频率]** 如果 SDK 频繁发出 `session.updated`，会频繁触发 `session_updated` 事件。→ 当前无证据表明频率过高，必要时可在后端做简单去重（比较 session 对象深相等）。
- **[Part 类型未来扩展]** SDK 未来可能增加新的 Part 类型。→ `message.part.updated` 的 `else` 分支保留 `logger.warn`，新类型不会报错，只是被忽略。

## Open Questions

- `Session` 类型（SDK 的 `EventSessionUpdated.properties.info`）的具体字段有哪些？需要确认后决定前端 `session` 字段的完整类型。目前按 `Record<string, unknown>` 处理即可。
- `message.updated` 中的 `Message` 类型包含 `AssistantMessage` 和 `UserMessage`，是否需要区分处理？当前设计统一发 `message_completed`，前端按 `role` 字段区分。
