## Context

当前项目使用内存数据库，重启后端会导致数据丢失。同时，在调试 SSE 消息传递和 OpenCode SDK 集成时，现有日志不够详细，难以追踪问题。

## Goals / Non-Goals

**Goals:**
- 将数据库从内存存储切换到 SQLite 持久化存储
- 优化后端日志，增加更详细的调试信息
- 确保 session 自动创建 opencodeSessionId

**Non-Goals:**
- 不实现数据库迁移工具（当前不需要历史数据）
- 不改变现有的 API 接口
- 不实现数据库备份/恢复功能

## Decisions

1. **数据库切换**: 使用已有的 `src/server/src/db/index.ts` (SQLite 实现) 替代 `index-memory.ts`
   - **Rationale**: SQLite 实现已存在，只需修改导入即可
   - **Alternative**: 继续使用内存数据库 + 定期序列化（复杂且不必要）

2. **日志优化**: 在关键路径增加 console.log 和 logger 调用
   - **Rationale**: 快速定位问题，不需要复杂的日志系统改造
   - **Alternative**: 集成更复杂的日志分析工具（超出当前范围）

3. **Session 自动补全**: 在 `sendMessage` 和 `subscribeToSessionEvents` 中自动创建缺失的 `opencodeSessionId`
   - **Rationale**: 确保消息传递始终工作，不管 session 是如何创建的
   - **Alternative**: 要求所有 session 创建都必须经过完整流程（改变现有行为）

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| SQLite 数据库文件可能损坏 | 使用 SQLite 的 WAL 模式，定期备份（手动） |
| 日志过多影响性能 | 仅在开发环境输出详细日志，生产环境可配置 |
| 自动创建 opencodeSessionId 可能导致状态不一致 | 在创建前检查是否已存在，确保幂等 |
