## Why

当前前端使用模拟数据（mockData.ts），且数据模型与后端已有的规范 API 数据结构不一致。这导致无法连接真实后端，阻碍了项目的进一步开发和集成测试。后端的数据结构已经是规范的，我们需要调整前端以适配后端，而不是修改后端。

## What Changes

- 前端从使用 `mockData.ts` 切换为调用真实后端 API
- 调整前端组件以适配后端返回的数据模型
- 前端增加对缺失 UI 字段的合理默认值处理
- 添加 `GET /api/projects` 端点（后端缺失的关键端点）
- 移除硬编码的模拟数据，改为从 API 动态获取

## Capabilities

### New Capabilities
- `project-list-api`: 项目列表 API 集成与数据适配
- `api-client-integration`: 前端 API 客户端完整集成

### Modified Capabilities
（无现有 capability 需要修改）

## Impact

- **前端代码**: `src/app/pages/ProjectList.tsx`, `src/app/pages/AIChat.tsx`, `src/app/api/client.ts`, `src/app/data/mockData.ts`
- **后端代码**: `src/server/src/routes/projects.ts`, `src/server/src/services/project.ts`, `src/server/src/db/index.ts`
- **API**: 添加 `GET /api/projects` 端点
- **数据模型**: 前端适配后端 Project/Session/ChatMessage 数据结构

