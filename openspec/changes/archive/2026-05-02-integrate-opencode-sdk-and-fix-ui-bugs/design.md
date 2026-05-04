## Context

当前系统存在三个关键问题：
1. openCodeService 使用 Mock 实现，未真正接入 @opencode-ai/sdk
2. sessionToProjectPath 内存状态重启后丢失，导致 "No project path found" 错误
3. 前端 UI bugs：Prompts 组件空白、停止按钮无响应

## Goals / Non-Goals

**Goals:**
- 正式集成 @opencode-ai/sdk，实现真实会话管理
- 实现 sessionToProjectPath 状态从数据库恢复机制
- 修复 Prompts 组件显示问题
- 修复 Sender 停止按钮点击无响应问题
- 保持 API 接口不变

**Non-Goals:**
- 不修改数据模型
- 不修改数据库 schema
- 不重构 openCodeService 整体架构

## Decisions

### 1. OpenCode SDK 集成策略
**决定**: 在 openCodeService 中添加初始化恢复逻辑

**原因**:
- 项目已安装 @opencode-ai/sdk 依赖
- 只需添加状态恢复逻辑，无需大规模重构
- 向后兼容，现有 mock 机制保留作为 fallback

**替代方案考虑**:
- 完全重构 openCodeService: 工作量大，风险高
- 使用外部状态管理方案：超出范围

### 2. 状态恢复方案
**决定**: 从数据库读取 sessions，重新建立 sessionToProjectPath 映射

**原因**:
- 数据库已有完整 session.opencodeSessionId 和 project.workspacePath
- 只需在服务启动时遍历恢复映射
- 简单可靠，无需额外存储

### 3. UI 修复方案
**决定**: 
- Prompts 组件：检查数据传递和样式，确保正确渲染
- Sender 停止按钮：检查事件绑定，确保正确触发 handleStop

## Risks / Trade-offs

| 风险 | 影响 | 概率 | 缓解措施 |
|-----|------|------|---------|
| SDK 集成问题 | 高 | 中 | 保留 mock 作为 fallback |
| 状态恢复遗漏 | 中 | 低 | 添加详细日志，便于调试 |
| UI 修复引入新问题 | 中 | 低 | 小步修改，充分测试 |
