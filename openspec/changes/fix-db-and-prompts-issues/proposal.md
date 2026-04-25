## Why

当前后端仍在使用内存数据库（index-memory.ts），导致重启后端数据丢失且 openCodeService 无法找到 session 对应的 project path。同时，前端 Prompts 组件显示为空，用户体验不佳。

## What Changes

- 将后端服务从内存数据库切换到 SQLite 数据库（更新导入语句）
- 修复前端 Prompts 组件的显示问题
- 确保数据库持久化和 openCodeService 状态一致性

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- 后端服务层（services/session.ts, services/project.ts）
- 前端聊天页面（AIChat.tsx）
