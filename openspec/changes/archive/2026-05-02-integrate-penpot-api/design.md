## Context

AIPM-manager 是一个 AI 驱动的原型设计工作台，集成了 OpenCode（AI Agent）和 Penpot（设计工具）。当前 Penpot 对接是占位 stub，需要替换为真实的 REST RPC API 调用。

Penpot 实例: `https://test-mcp.penpot.dev`（Cloud 测试环境）
Team ID: `2f2b18c2-ccdd-81b2-8007-dfa81d582a21`
Penpot 数据层级: Team → Project → File → Page

Penpot RPC API 使用 `POST /api/rpc/command/<method>`，认证方式为 `Authorization: Token <access-token>`，支持 `application/json` Content-Type。

当前代码结构:
- `src/server/src/services/` — 已有 `opencode.ts`、`project.ts`、`session.ts`
- `src/server/src/db/schema.ts` — projects 表有 `penpot_file_id` 字段（存假数据）
- `src/app/pages/AIChat.tsx` — 右侧 iframe 硬编码 `https://petpon.io`

## Goals / Non-Goals

**Goals:**
- 创建 AIPM 项目时自动在 Penpot 创建 Project + File，成功后落库，失败则回滚并提示
- Chat 页面右侧 iframe 动态加载项目对应的 Penpot workspace URL
- Chat 页面提供"打开 Penpot 文件"外链按钮
- 删除 AIPM 项目时同步删除 Penpot 资源

**Non-Goals:**
- 多用户 Penpot Token 管理（当前使用全局单一 Token）
- Penpot 文件的读取/编辑 API 集成（通过 MCP 在 AI Agent 层面做，不在本次范围）
- Penpot 文件内容同步/推送通知
- 自定义渲染 Penpot 设计数据（直接 iframe 嵌入完整编辑器）

## Decisions

### Decision 1: Penpot Project 与 AIPM Project 一对一映射

每个 AIPM 项目在 Penpot 创建 1 个 Project + 1 个初始 File。

**替代方案**: 只创建 File 不创建 Project（放到一个共享 Penpot Project 下）— 不采用，因为 Penpot Project 是文件分组单元，一对一映射更清晰，且删除时只需删 Penpot Project（其下 File 自动级联删除）。

### Decision 2: 两步创建 + 回滚策略

```
Step 1: create-project → penpotProjectId
Step 2: create-file   → penpotFileId
```

- Step 1 失败 → throw，不创建任何东西
- Step 2 失败 → 调 delete-project 回滚 Step 1，然后 throw
- 前端 catch → Toast 提示

**替代方案**: 事务性创建 — Penpot API 不支持事务，只能手动补偿。两步已经是最小步骤，回滚逻辑简单。

### Decision 3: iframe 嵌入 Penpot workspace 页面

URL 格式: `https://test-mcp.penpot.dev/#/workspace?team-id={teamId}&file-id={fileId}&page-id={pageId}`

初期只提供 file-id，不指定 page-id（让 Penpot 默认打开第一页）。

sandbox 属性: `allow-same-origin allow-scripts allow-popups allow-forms allow-popups-to-escape-sandbox allow-downloads`

**替代方案**: 通过 API 导出画板数据 + 自定义渲染 — 不采用，因为无法实现完整的鼠标/键盘交互需求。

### Decision 4: 配置通过环境变量管理

```
PENPOT_BASE_URL=https://test-mcp.penpot.dev
PENPOT_ACCESS_TOKEN=<token>
PENPOT_TEAM_ID=2f2b18c2-ccdd-81b2-8007-dfa81d582a21
```

启动时校验必需变量，缺失则 warn 日志但不阻塞启动（Penpot 功能降级）。

### Decision 5: 新增 penpotProjectId 字段

数据库 projects 表新增 `penpot_project_id TEXT` 字段。penpotTeamId 不存数据库（从环境变量读取），但通过 API 返回给前端构建 iframe URL。

### Decision 6: "打开 Penpot 文件"按钮

在 Chat 页面顶部 Header 区域（面包屑旁）增加一个图标按钮，点击后 `window.open` 打开 Penpot 文件 URL（新标签页）。避免 iframe 内登录后无法回到文件页面的问题。

## Risks / Trade-offs

- **[Risk] Penpot API 不可达** → 后端 service 层捕获网络错误，返回清晰错误信息，前端 Toast 提示。Penpot 功能降级但系统不崩溃。
- **[Risk] Access Token 过期** → 启动时不预验证，运行时 401 错误正常抛出。日志记录认证失败详情。
- **[Risk] iframe 跨域 Cookie 限制** → 用户需先在同一浏览器登录 Penpot。若未登录显示 Penpot 登录页，这是可接受的行为。
- **[Risk] 回滚时 delete-project 失败** → 记录错误日志，返回创建失败错误。Penpot 侧可能残留孤儿 Project，需人工清理。
- **[Trade-off] 全局单一 Token vs 多用户 Token** → 当前单用户场景用全局 Token，未预留多用户扩展。未来如需多用户，需重构为用户级 Token 存储。
