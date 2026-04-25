## Why

当前项目创建流程中，Penpot 文件创建是一个纯占位 stub（返回 `penpot-file-${Date.now()}`），并未真正调用 Penpot API。Chat 页面右侧预览区 iframe 硬编码了无关 URL，无法展示与项目绑定的 Penpot 设计文件。需要将 Penpot 真正对接，实现创建时自动建文件、预览区实时展示设计、删除时同步清理。

## What Changes

- 新增 `PenpotService`，封装 Penpot REST RPC API 调用（create-project、create-file、delete-project），通过 Access Token 认证
- 项目创建流程改为：先创建 Penpot Project → 创建 Penpot File → 全部成功后落库；任一步失败则回滚已创建的 Penpot 资源并 Toast 提示
- 数据库 `projects` 表新增 `penpot_project_id` 字段，`penpot_file_id` 存储真实 File ID
- Chat 页面右侧 iframe 改为动态加载项目对应的 Penpot workspace URL，支持完整交互
- Chat 页面顶部增加"打开 Penpot 文件"按钮，方便用户登录后回到文件页面
- 项目删除时同步调用 Penpot API 删除对应的 Project（含 File）
- 前端 `Project` 类型新增 `penpotProjectId`、`penpotTeamId` 字段

## Capabilities

### New Capabilities
- `penpot-api-integration`: Penpot REST RPC API 的后端服务封装，包括认证、创建 Project/File、删除 Project，以及项目创建/删除流程的回滚机制
- `penpot-embed-preview`: Chat 页面右侧嵌入 Penpot 设计文件预览，动态构建 iframe URL，支持完整鼠标/键盘交互
- `penpot-open-file-button`: Chat 页面提供打开 Penpot 文件的外链按钮

### Modified Capabilities
- `project-creation`: 项目创建流程从 stub 改为真实 Penpot API 调用，新增回滚逻辑，数据模型增加 penpotProjectId 字段

## Impact

- **后端新增**: `src/server/src/services/penpot.ts`（PenpotService）
- **后端修改**: `project.ts`（创建/删除流程）、`db/schema.ts`（新增字段）、`db/index.ts`（CRUD 适配）、`types/index.ts`（类型更新）
- **前端修改**: `AIChat.tsx`（iframe 动态化 + 打开文件按钮）、`ProjectList.tsx`（创建失败 Toast）、`api/client.ts`（类型更新）
- **环境变量**: 新增 `PENPOT_BASE_URL`、`PENPOT_ACCESS_TOKEN`、`PENPOT_TEAM_ID`
- **Penpot API 依赖**: 需要 Penpot Cloud (test-mcp.penpot.dev) 可达、Access Token 有效
