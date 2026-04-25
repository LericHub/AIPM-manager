## Context

当前后端服务存在两个关键问题：
1. 使用内存数据库（index-memory.ts）而非 SQLite，导致重启后数据丢失
2. openCodeService 的 sessionToProjectPath Map 与数据库不同步，导致 "No project path found" 错误
3. 前端 Prompts 组件显示为空，影响用户体验

项目已配置好 SQLite 数据库（src/server/src/db/index.ts），但未被使用。

## Goals / Non-Goals

**Goals:**
- 切换后端到 SQLite 持久化数据库
- 确保 openCodeService 能正确关联 session 和 project path
- 修复前端 Prompts 组件显示问题
- 最小化代码改动

**Non-Goals:**
- 不修改数据模型
- 不修改 API 接口
- 不重构 openCodeService 内部实现

## Decisions

### 1. 数据库切换
**决定**: 更新导入语句，从 index-memory.ts 改为 index.ts

**原因**:
- SQLite 实现已存在且功能完整
- 只需修改 2 个文件的导入语句
- 避免了大规模重构

**替代方案考虑**:
- 重构内存数据库: 工作量大，无必要
- 使用其他数据库: 超出范围

### 2. Prompts 组件修复
**决定**: 检查并修复 Prompts 组件的数据传递和样式

**原因**:
- SUGGESTIONS 数据已定义，问题可能在组件使用方式
- 需要验证 @ant-design/x Prompts 组件的正确用法

## Risks / Trade-offs

| 风险 | 影响 | 概率 | 缓解措施 |
|-----|------|------|---------|
| SQLite 数据库已有数据冲突 | 中 | 低 | 检查现有 data/aipm-manager.db，必要时备份 |
| openCodeService 状态丢失 | 高 | 中 | 重启后端后需要重新创建 session |
