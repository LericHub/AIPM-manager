## Why

当前项目虽然已安装 @opencode-ai/sdk 并完成了基础后端封装，但前端仍在使用 mock 数据，SDK 的完整功能（实时流式响应、工具调用展示、会话生命周期管理）尚未正式接入。需要打通前后端联调，实现从前端到 SDK 的完整链路。

## What Changes

- 前端 AIChat 页面从使用 mock 数据改为调用真实后端 API
- 实现 SSE 事件订阅，支持 AI 回复的流式增量渲染
- 完善消息状态管理，实现前后端消息同步
- 支持工具调用（tool_call/tool_result）的 UI 展示
- 完善会话生命周期管理（新建、切换、停止）
- 添加完善的错误处理和加载状态反馈

## Capabilities

### New Capabilities
- `sdk-chat-integration`: 完整的 SDK 聊天集成，包括消息发送、流式响应、工具调用展示
- `real-time-event-streaming`: SSE 实时事件流处理和 UI 更新

### Modified Capabilities
（无现有能力的需求变更）

## Impact

- 前端：`src/app/pages/AIChat.tsx`、`src/app/api/client.ts`
- 后端：`src/server/src/services/session.ts`、`src/server/src/services/opencode.ts`
- API：`/api/sessions/*` 端点（已有但需要完善前端调用）
- 依赖：已安装的 `@opencode-ai/sdk: ^1.4.6`
