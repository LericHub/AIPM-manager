## Context

当前 AIPM Manager 已有：
- 项目列表页和 AI 聊天页的 UI 原型
- 后端基础架构（Express + SQLite + better-sqlite3）
- OpenCode SDK 集成框架
- 基础的 Project/Session/Message 数据模型

当前限制：
- 只能使用预设的测试数据，无法创建新项目
- 数据库 projects 表使用 local_path 字段，需要更新为 workspace_path
- 缺少 opencode_project_id 字段
- 前端使用 mock 数据，未连接真实 API

## Goals / Non-Goals

**Goals:**
- 实现完整的项目创建流程（Workspace + OpenCode + Penpot）
- 更新数据库 schema 和数据模型
- 实现项目列表 API
- 前端从 mock 数据切换到真实 API
- 自动创建首个 Session，自动进入最新 Session

**Non-Goals:**
- 项目文件浏览/管理（后续版本）
- 项目编辑/删除功能（后续版本）
- 多人协作和权限控制（后续版本）
- 项目类型和模板（后续版本）

## Decisions

### 1. 数据库 Schema 更新
**Decision**: 直接替换 `local_path` 为 `workspace_path`，新增 `opencode_project_id` 字段

**Rationale**: 避免字段混淆，清晰反映新的数据模型。由于当前只有测试数据，无需复杂迁移。

**Alternatives considered**:
- 保留 `local_path` 作为别名：增加复杂度，无实际价值
- 新增 `workspace_path` 同时保留 `local_path`：数据冗余

### 2. 项目创建步骤执行策略
**Decision**: 部分并行执行：Workspace 创建（串行）→ OpenCode + Penpot（并行）→ 写入数据库

**Rationale**: Workspace 创建是本地操作，速度快，作为第一步。OpenCode 和 Penpot 都是外部 API 调用，可以并行执行以节省时间。

**Alternatives considered**:
- 完全串行：更安全但更慢
- 完全并行：复杂度高，Workspace 需先完成

### 3. 重试策略
**Decision**: 每步骤失败后自动重试 3 次，仍失败则 Toast 用户

**Rationale**: 外部 API 调用可能偶尔失败，自动重试提升用户体验。3 次是合理的平衡。

### 4. Workspace 根目录
**Decision**: 暂时写死为 `~/AIPM-Workspaces/`，后续版本可配置

**Rationale**: 简化 V1 实现，避免配置管理复杂度。

### 5. Session 命名
**Decision**: 自动创建的 Session 命名为 "Session 1"，后续 Session 递增编号

**Rationale**: 简单清晰，用户可后续重命名。

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| OpenCode/Penpot API 不可用 | 提供清晰的错误提示，用户可重试 |
| 数据库 schema 变更导致数据丢失 | 由于当前只有测试数据，可接受；正式版本会有迁移脚本 |
| Workspace 目录创建失败（权限问题） | 捕获错误并提示用户检查权限 |
| 并行步骤中一个成功一个失败 | 暂不处理回滚，用户可删除项目重试 |

## Open Questions

1. OpenCode SDK 初始化项目的具体 API 是什么？
2. Penpot OpenAPI 创建文件的具体端点和参数是什么？
3. Workspace 根目录的具体路径配置方式？
