## Why

当前项目无法创建新项目，只能使用预设的测试数据。用户需要能够创建新项目，关联 OpenCode 项目和 Penpot 文件，并在项目内进行 AI 对话生成设计。

## What Changes

- 新增 `POST /api/projects` 端点，支持创建新项目
- 新增 `GET /api/projects` 端点，获取所有项目列表
- 更新数据库 `projects` 表，新增 `workspace_path` 和 `opencode_project_id` 字段，移除 `local_path` 字段
- 前端新增"新建项目"弹窗交互
- 前端项目列表从使用 mock 数据改为调用真实 API
- 新建项目时自动创建第一个 Session
- 进入项目聊天页时自动进入最新 Session

**BREAKING**: 数据库 `projects` 表结构变更，`local_path` 字段被移除

## Capabilities

### New Capabilities
- `project-creation`: 新建项目功能，包括 Workspace 目录创建、OpenCode 项目初始化、Penpot 文件创建
- `project-listing`: 项目列表获取与展示
- `project-session-auto-creation`: 新建项目时自动创建第一个 Session，进入项目时自动进入最新 Session

### Modified Capabilities
（无现有 capability 需要修改）

## Impact

- **前端代码**: `src/app/pages/ProjectList.tsx`, `src/app/api/client.ts`, `src/app/data/mockData.ts`
- **后端代码**: `src/server/src/routes/projects.ts`, `src/server/src/services/project.ts`, `src/server/src/db/index.ts`, `src/server/src/db/schema.ts`, `src/server/src/types/index.ts`
- **数据库**: `projects` 表结构变更
- **API**: 新增 `GET /api/projects` 和 `POST /api/projects` 端点
