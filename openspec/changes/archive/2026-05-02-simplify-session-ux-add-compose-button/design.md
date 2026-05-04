## Context

当前 AIChat 页面使用 Splitter 布局，左侧显示 Session 历史列表。系统后端已支持多 Session 存储、OpenCode SDK 已有 `session.summarize()` 压缩能力。历史 Session 数据保留在 SQLite 中。

## Goals / Non-Goals

**Goals:**
- 简化 UX：移除左侧 Session 列表，用户只关注当前对话
- 自动进入最新 Session：进入 Chat 页时自动选择/创建
- 提供「压缩上下文」按钮能力
- 零数据迁移风险（不删除历史）

**Non-Goals:**
- 实现 `/clear` 指令
- 暴露历史 Session 回看入口
- 修改现有数据结构或删除历史数据

## Decisions

### Session 选择策略
- 采用：按 `updatedAt` 倒序，其次 `createdAt` 倒序
- 原因：`updatedAt` 更贴近"最近正在工作的会话"
- 前端显式排序，不依赖后端返回顺序

### 压缩能力接入
- 采用：直接调用 SDK `session.summarize()` API
- 原因：语义明确，是 SDK 正式能力，而非命令通道 `command("session.compact")`

### 历史数据策略
- 采用：隐藏 UI，但不删除 DB 历史 Session
- 原因：避免数据迁移风险，保留审计/回溯/debug 可能性

### 压缩按钮交互
- 采用：独立按钮，不走文本命令解析
- 原因：用户目标明确，避免混淆"消息"和"控制命令"

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| `AIChat.tsx` 文件较大（824行），状态耦合重 | 渐进式重构：先移除 UI，再调整状态，最后加按钮 |
| 「最新 Session」的排序字段可能不符合预期 | 前端显式排序规则，便于后续调整 |
| 压缩后 UI 可能没有可见变化 | 提供明确的 Toast 反馈，让用户知道操作完成 |
| 历史 Session 隐藏后，用户若需要回找无入口 | 暂不提供，后续若有需求可再加轻量入口 |

## Open Questions

- SDK `session.summarize()` 后，是否会生成新的系统消息？（需要实际测试验证）
