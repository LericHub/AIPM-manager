## Context

当前项目正在集成 OpenCode SDK，在探索过程中发现了几个需要明确的问题：
1. SDK API 命名混淆（`session` vs `session2`）
2. SDK 使用模式选择（`createOpencode` vs `createOpencodeClient`）
3. 需要验证 SDK 能否成功接入

相关文档和代码已存在于 `implement-bff-opencode-integration` change 中，但需要更新。

## Goals / Non-Goals

**Goals:**
- 明确 SDK API 正确用法
- 记录 SDK 使用模式决策
- 创建最小测试脚本验证 SDK 接入
- 更新现有设计文档

**Non-Goals:**
- 完整实现 BFF 集成（这在另一个 change 中）
- 前端集成
- Penpot 集成

## Decisions

### 1. SDK API 选择

**决策**：使用 `client.session`，而非 `client.session2`

**原因**：
- SDK 类型定义显示 `client.session` getter 实际返回 `Session2` 类型
- `Session2` 是稳定版 API
- 避免未来版本中 `session2` 被移除的风险

**替代方案**：
- 用 `client.session2`：但这是过渡命名，可能被弃用

### 2. SDK 使用模式决策

**决策**：
- **验证阶段（开发环境）**：使用模式 2 - `createOpencodeClient()`
- **生产环境**：使用模式 1 - `createOpencode()`

**原因**：
- 模式 2（`createOpencodeClient`）：
  - 快速验证，不需要管理 server 生命周期
  - 假设 OpenCode server 已通过 CLI 独立运行
- 模式 1（`createOpencode`）：
  - 一体化部署，自动管理 server 生命周期
  - 简化部署，减少运维复杂度

**替代方案**：
- 始终用模式 1：开发时不够灵活
- 始终用模式 2：生产环境部署复杂

### 3. 测试策略

**决策**：创建最小测试脚本，只验证 SDK 基础接入

**测试内容**：
- 临时目录
- 发送 "hello" 消息
- 验证关键 API：create client, create session, send message

**原因**：
- 快速验证 SDK 能否工作
- 避免复杂的测试场景

## Risks / Trade-offs

| 风险 | 影响 | 缓解措施 |
|-----|------|---------|
| SDK 版本不匹配 | 高 | 明确指定正确版本号（1.4.6） |
| 测试时 OpenCode server 未运行 | 中 | 在测试脚本中添加检查提示 |
| 模式切换时的配置差异 | 低 | 通过环境变量控制模式选择 |
