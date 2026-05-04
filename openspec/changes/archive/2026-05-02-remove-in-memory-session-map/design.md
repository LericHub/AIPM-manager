## Context

当前 openCodeService 使用内存 Map `sessionToProjectPath` 来存储 ocSessionId 到 projectPath 的映射。该 Map 仅在创建新 session 时设置，重启后端后清空，导致发送消息时报错 "No project path found"。数据库中已有完整信息（sessions.opencode_session_id 和 projects.workspace_path），无需双重存储。

## Goals / Non-Goals

**Goals:**
- 移除内存 Map 依赖，确保重启后仍能正常工作
- 通过数据库作为唯一数据源，确保数据一致性
- 保持 API 接口不变
- 最小化代码改动

**Non-Goals:**
- 不修改数据模型
- 不修改 API 接口
- 不重构 openCodeService 整体架构

## Decisions

### 1. 数据查询策略
**决定**: 添加数据库反向查询方法，通过 ocSessionId 查询 session

**原因**:
- 数据库已有完整信息，无需内存缓存
- 避免双重存储导致的数据不一致
- 查询量小，性能影响可忽略

**替代方案考虑**:
- 启动时恢复内存 Map: 仍依赖内存，重启仍有风险
- 使用外部缓存: 增加复杂度，超出范围

### 2. 修改范围
**决定**: 仅修改 openCodeService 相关方法，移除 Map 相关代码

**原因**:
- 最小化改动范围
- 降低风险
- 便于回滚

## Risks / Trade-offs

| 风险 | 影响 | 概率 | 缓解措施 |
|-----|------|------|---------|
| 查询性能影响 | 低 | 低 | 查询量小，加索引（如需要）|
| 反向查询找不到 session | 中 | 低 | 完善错误处理和日志 |
