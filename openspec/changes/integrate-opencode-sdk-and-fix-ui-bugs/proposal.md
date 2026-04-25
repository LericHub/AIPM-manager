## Why

当前 openCodeService 未真正接入 OpenCode SDK，使用 Mock 实现导致 sessionToProjectPath 内存状态在重启后丢失，发送消息时报错 "No project path found"。同时前端存在两个 UI bug：Prompts 组件初始状态空白、发送消息后停止按钮无响应。

## What Changes

- 正式集成 @opencode-ai/sdk，实现完整的 OpenCode 会话管理
- 修复 openCodeService 状态持久化问题，从数据库恢复 session 关联
- 修复前端 Prompts 组件显示问题
- 修复 Sender 停止按钮点击无响应问题

## Capabilities

### New Capabilities

- `opencode-sdk-integration`: 正式集成 OpenCode SDK，支持真实会话管理

### Modified Capabilities

## Impact

- 后端服务层（services/opencode.ts, services/session.ts）
- 前端聊天页面（AIChat.tsx）
