## Why

当前项目使用内存数据库，重启后端会导致数据丢失，不利于开发和测试。同时，现有日志不够详细，调试消息传递和 SSE 事件时难以追踪问题。

## What Changes

- 将内存数据库切换为 SQLite 持久化数据库
- 优化后端日志输出，增加更详细的调试信息
- 确保 session 自动创建 opencodeSessionId 以便消息传递正常工作

## Capabilities

### New Capabilities

- `sqlite-persistence`: SQLite 数据库持久化支持

### Modified Capabilities

- `backend-logging`: 优化日志展示，增加更详细的调试信息

## Impact

- 后端数据库层 (`src/server/src/db/`)
- 会话服务 (`src/server/src/services/session.ts`)
- OpenCode 服务 (`src/server/src/services/opencode.ts`)
