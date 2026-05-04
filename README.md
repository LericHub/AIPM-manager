# AIPM Manager

AI 驱动的产品设计工作台，设计师与 Agent 对话生成原型设计。

## 产品概述

这是一个 AI 驱动的设计工作台，设计师在页面左侧与 Agent 对话，同时观察 Agent 在右侧操作 Penpot 画布。

## 技术栈

| 层级 | 技术选择 |
|-----|---------|
| 前端 | React + TypeScript + Vite |
| BFF | Node.js + Express + TypeScript |
| 数据库 | SQLite + better-sqlite3 |
| OpenCode 集成 | `@opencode-ai/sdk` |
| 样式 | Tailwind CSS |
| UI 组件 | shadcn/ui |

---

## 系统架构

![系统架构图](docs/architecture.jpg)

---

## 模块设计

### 核心产品模型

```
应用项目
  -> 本地文件夹 (Workspace)
  -> OpenCode 项目上下文
  -> Penpot 项目/文件
  -> 多个 AI 会话 (Sessions)

V1 UI
  -> 项目列表页
  -> 项目详情/聊天页
     -> 左侧：会话列表 + 聊天区
     -> 右侧：Penpot 画布预览
```

### 新建项目流程

```
1. 用户点击"新建项目"
   ↓
2. 显示弹窗：输入项目名称
   ↓
3. 后端执行创建流程：
   ├─ 步骤 A: 创建 Workspace 目录（串行）
   │   路径: {root_dir}/{project_id}/
   ├─ 步骤 B & C: 并行执行
   │   ├─ OpenCode 初始化项目，获取 opencodeProjectId 和 description
   │   └─ Penpot 创建项目文件，获取 penpotFileId
   └─ 步骤 D: 写入数据库（串行）
   ↓
4. 自动创建第一个 Session
   ↓
5. 前端：关闭弹窗，刷新项目列表，进入新项目的聊天页

重试策略：每步骤失败后自动重试 3 次，仍失败则 Toast 提示用户
```

### 项目页面流程

- 项目列表页 → 点击项目卡片 → 进入 AIChat 聊天页
- 每次进入聊天页，自动进入该项目的最新 Session
- 新建项目时，自动创建第一个 Session

### Workspace 目录结构

Workspace 目录完全由 Agent 控制组织，前端仅展示（后续版本）：

```
/path/to/workspace/
├── requirements/  (需求文档文件夹)
├── prototypes/    (原型文件夹)
└── assets/        (资源文件夹)
```

---

## 数据库设计

### 数据模型

#### Project (项目)
```typescript
interface Project {
  id: string;                    // 项目唯一标识
  name: string;                  // 项目名称
  description: string;           // 项目描述（来自 OpenCode）
  workspacePath: string;         // 本地 Workspace 目录路径
  opencodeProjectId: string;     // OpenCode 项目 ID
  penpotFileId: string;          // Penpot 文件 ID
  createdAt: string;             // 创建时间 (ISO 8601)
  updatedAt: string;             // 更新时间 (ISO 8601)
}
```

#### Session (会话)
```typescript
interface Session {
  id: string;                    // 会话唯一标识
  projectId: string;             // 所属项目 ID
  name: string;                  // 会话名称
  opencodeSessionId?: string;    // OpenCode 会话 ID (可选)
  createdAt: string;             // 创建时间 (ISO 8601)
  updatedAt: string;             // 更新时间 (ISO 8601)
}
```

#### ChatMessage (聊天消息)
```typescript
interface ChatMessage {
  id: string;                    // 消息唯一标识
  sessionId: string;             // 所属会话 ID
  role: "user" | "assistant";    // 消息角色
  content: string;               // 消息内容
  timestamp: string;             // 时间戳 (ISO 8601)
}
```

### 数据库 Schema

```sql
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  workspace_path TEXT NOT NULL,
  opencode_project_id TEXT,
  penpot_file_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  opencode_session_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_project_id ON sessions(project_id);
CREATE INDEX IF NOT EXISTS idx_messages_session_id ON messages(session_id);
```

---

## API 端点设计

### 通用响应格式

**成功响应**:
```json
{
  "id": "xxx",
  "name": "xxx",
  ...
}
```

**错误响应**:
```json
{
  "error": "Error message description"
}
```

### 项目相关端点

| 端点 | 方法 | 功能 | 状态 |
|------|------|------|------|
| `/api/projects` | `GET` | 获取所有项目列表 | ✅ |
| `/api/projects` | `POST` | 创建新项目 | ✅ |
| `/api/projects/:projectId` | `GET` | 获取单个项目 | ✅ |
| `/api/projects/:projectId/sessions` | `GET` | 获取项目的会话列表 | ✅ |
| `/api/projects/:projectId/sessions` | `POST` | 创建新项目会话 | ✅ |

### 会话相关端点

| 端点 | 方法 | 功能 | 状态 |
|------|------|------|------|
| `/api/sessions/:sessionId` | `GET` | 获取会话详情 | ✅ |
| `/api/sessions/:sessionId/messages` | `GET` | 获取会话消息 | ✅ |
| `/api/sessions/:sessionId/messages` | `POST` | 发送消息 | ✅ |
| `/api/sessions/:sessionId/abort` | `POST` | 中止会话 | ✅ |
| `/api/sessions/:sessionId/events` | `GET` | SSE 事件流 | ✅ |

### 其他端点

| 端点 | 方法 | 功能 | 状态 |
|------|------|------|------|
| `/health` | `GET` | 健康检查 | ✅ |
| `/` | `GET` | API 信息 | ✅ |

### SSE 事件类型

```typescript
type SSEEventType =
  | "message_delta"    // 消息增量更新
  | "tool_call"        // 工具调用
  | "tool_result"      // 工具结果
  | "session_updated"  // 会话状态更新
  | "error";           // 错误
```

---

## 后端服务模块建设情况

### 已完成模块 ✅

| 模块 | 文件 | 功能 |
|-----|------|------|
| 数据库层 | `db/index.ts`, `db/schema.ts` | Project/Session/Message 表结构，基础 CRUD 操作 |
| 项目服务 | `services/project.ts` | getAllProjects, getProject, getProjectSessions, createProject（含完整创建流程） |
| 会话服务 | `services/session.ts` | getSession, createSession, getSessionMessages, sendMessage, abortSession, subscribeToSessionEvents |
| OpenCode 服务 | `services/opencode.ts` | Mock 实现（createSession, prompt, abort, subscribeToSession） |
| 项目路由 | `routes/projects.ts` | 所有项目相关端点 |
| 会话路由 | `routes/sessions.ts` | 所有会话相关端点 |

### 待完善模块 ⚠️

| 模块 | 状态 | 说明 |
|-----|------|------|
| OpenCode 服务 | Mock | 当前为 Mock 实现，需要集成真实的 `@opencode-ai/sdk` |
| Penpot 集成 | 缺失 | 需要实现 Penpot OpenAPI 调用，主要是创建 Penpot 文件 |
| 配置管理 | 缺失 | Workspace 根目录、API keys 等配置 |
| 错误处理 | 待完善 | 更完善的错误处理和日志 |

### 关键决策

- **架构**: 应用有自己的 BFF，浏览器不直接连 OpenCode
- **数据库**: 使用 SQLite + better-sqlite3（轻量级，适合 V1）
- **SDK 选择**: 使用稳定版 `Session2`（`client.session2`）
- **AI 操作**: Penpot 操作完全由 OpenCode Agent 通过 MCP 完成，应用层不实现
- **项目管理**: 暂时不考虑项目类型、多人协作、权限控制
- **文件管理**: 文件操作暂不通过前端界面，仅通过 AI 生成/修改

---

## 环境要求

- **Node.js**: v20.14.0 (LTS)
- **包管理器**: npm

建议使用 [nvm](https://github.com/nvm-sh/nvm) 来管理 Node.js 版本：
```bash
# 安装 nvm（如未安装）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash

# 安装并使用项目指定的 Node.js 版本
nvm install
nvm use
```

---

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动服务

需要三个终端窗口分别启动三个服务：

**终端 1 - 启动 OpenCode 服务器：**
```bash
opencode serve --port 4096
```

OpenCode 服务器将在 `http://localhost:4096` 启动

**终端 2 - 启动后端：**
```bash
cd src/server && npm run dev
```

后端将在 `http://localhost:3001` 启动

**终端 3 - 启动前端：**
```bash
npm run dev
```

前端将在 `http://localhost:5173` 启动

### 访问应用

在浏览器中打开: http://localhost:5173

---

## V1 范围

### 包含功能
- ✅ 项目管理（新建、列表、查看）
- ✅ 连接 OpenCode（Mock 实现）
- ✅ 发送/接收消息
- ✅ 显示执行进度
- ✅ 停止运行
- ✅ 嵌入 Penpot（UI 已准备）

### 范围外
- 历史会话（除项目内最新会话外）
- 多项目资产文件管理
- AI 生成策略
- Penpot 生成逻辑
- 多人协作

---

## 官方文档

- OpenCode: https://opencode.ai/docs
- Penpot: https://help.penpot.app/
- Penpot MCP: https://penpot.app/penpot-mcp-server

---

## License

MIT
