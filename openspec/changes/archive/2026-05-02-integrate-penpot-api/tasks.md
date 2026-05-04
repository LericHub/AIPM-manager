## 1. PenpotService 后端服务

- [x] 1.1 创建 `src/server/src/services/penpot.ts`，实现 PenpotService 类：配置读取（PENPOT_BASE_URL, PENPOT_ACCESS_TOKEN, PENPOT_TEAM_ID）、通用 RPC 请求方法（含 Auth header、Content-Type: application/json、错误处理）
- [x] 1.2 实现 `createProject(name)` 方法：POST /api/rpc/command/create-project，body: { teamId, name }，返回 projectId
- [x] 1.3 实现 `createFile(projectId, name)` 方法：POST /api/rpc/command/create-file，body: { projectId, name }，返回 fileId
- [x] 1.4 实现 `deleteProject(projectId)` 方法：POST /api/rpc/command/delete-project，body: { id }
- [x] 1.5 实现 `getWorkspaceUrl(fileId)` 方法：返回 `{PENPOT_BASE_URL}/#/workspace?team-id={PENPOT_TEAM_ID}&file-id={fileId}`

## 2. 数据库 Schema 与类型变更

- [x] 2.1 在 `src/server/src/db/schema.ts` 的 projects 表新增 `penpot_project_id TEXT` 和 `penpot_team_id TEXT` 字段
- [x] 2.2 更新 `src/server/src/types/index.ts` 的 Project 接口：新增 `penpotProjectId: string` 和 `penpotTeamId: string`
- [x] 2.3 更新 `src/server/src/db/index.ts`：所有 project 查询/插入/映射增加 penpotProjectId 和 penpotTeamId 字段
- [x] 2.4 更新 seed 数据中的 penpot_project_id 和 penpot_team_id 字段

## 3. 项目创建流程改造

- [x] 3.1 修改 `src/server/src/services/project.ts` 的 `createProject()`：替换 `createPenpotFile()` stub，改为调用 `penpotService.createProject()` + `penpotService.createFile()`
- [x] 3.2 实现回滚逻辑：createProject 失败 → throw；createFile 失败 → deleteProject 回滚 → throw
- [x] 3.3 将 penpotProjectId 和 penpotTeamId 传入 db.createProject()

## 4. 项目删除流程改造

- [x] 4.1 在 `src/server/src/services/project.ts` 新增 `deleteProject()` 方法
- [x] 4.2 deleteProject 中先调用 `penpotService.deleteProject(penpotProjectId)`（若 penpotProjectId 存在），失败仅记日志不阻塞
- [x] 4.3 在路由层暴露 DELETE /api/projects/:projectId 端点（如不存在）

## 5. 前端类型与 API 层更新

- [x] 5.1 更新 `src/app/api/client.ts` 的 Project 接口：新增 `penpotProjectId` 和 `penpotTeamId`
- [x] 5.2 新增 `api.projects.delete(projectId)` 方法
- [x] 5.3 新增 `api.projects.getPenpotUrl(projectId)` 方法（或直接前端拼接）

## 6. Chat 页面 Penpot 嵌入预览

- [x] 6.1 修改 `AIChat.tsx` 右侧面板：iframe src 从硬编码改为动态构建 `{penpotBaseUrl}/#/workspace?team-id={penpotTeamId}&file-id={penpotFileId}`
- [x] 6.2 无 penpotFileId 时显示占位提示（如"暂无关联的设计文件"）
- [x] 6.3 更新 iframe sandbox 属性：`allow-same-origin allow-scripts allow-popups allow-forms allow-popups-to-escape-sandbox allow-downloads`
- [x] 6.4 预览区标题栏显示项目关联的 Penpot 文件名

## 7. "打开 Penpot 文件"按钮

- [x] 7.1 在 Chat 页面 Header 区域（面包屑右侧）添加"Open in Penpot"图标按钮
- [x] 7.2 点击后 `window.open(penpotWorkspaceUrl, '_blank')` 在新标签页打开 Penpot 文件
- [x] 7.3 无 penpotFileId 时按钮禁用或隐藏

## 8. 项目创建失败 Toast

- [x] 8.1 修改 `ProjectList.tsx` 的 `handleCreateProject`：catch 中添加 `message.error("创建项目失败: " + err.message)` Toast 提示
