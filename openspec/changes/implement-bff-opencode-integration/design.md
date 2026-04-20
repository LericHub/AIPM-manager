# Design: BFF + OpenCode Integration

## 系统架构

### 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        前端 (React)                          │
│  ┌──────────────────┐         ┌──────────────────┐            │
│  │  ProjectList     │         │   AIChat        │            │
│  └──────────────────┘         └──────────────────┘            │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP / SSE
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   BFF 层 (Node.js + Express)               │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Session 管理模块                         │  │
│  │  - 创建/获取会话                                      │  │
│  │  - 消息管理                                           │  │
│  │  - 执行控制 (停止)                                    │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              事件转发模块                             │  │
│  │  - 订阅 OpenCode 事件                                │  │
│  │  - 转发到前端 (SSE)                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              项目绑定模块                              │  │
│  │  - 读取项目绑定关系 (数据库)                           │  │
│  │  - 本地文件夹管理                                     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ OpenCode SDK
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  OpenCode Agent Runtime                    │
│  - Session API                                             │
│  - Event Stream                                            │
│  - MCP Servers (Penpot)                                    │
└─────────────────────────────────────────────────────────────┘
```

## API 设计

### REST API 端点

| 端点 | 方法 | 描述 | 请求体 | 响应 |
|-----|------|------|--------|------|
| `/api/projects/:projectId` | GET | 获取项目信息 | - | `{ id, name, description, localPath, penpotFileId }` |
| `/api/projects/:projectId/sessions` | GET | 获取项目会话列表 | - | `[{ id, name, createdAt, updatedAt }]` |
| `/api/projects/:projectId/sessions` | POST | 创建新会话 | `{ name? }` | `{ id, name, createdAt }` |
| `/api/sessions/:sessionId` | GET | 获取会话详情 | - | `{ id, name, projectId, createdAt, updatedAt }` |
| `/api/sessions/:sessionId/messages` | GET | 获取会话消息 | - | `[{ id, role, content, timestamp }]` |
| `/api/sessions/:sessionId/messages` | POST | 发送消息 | `{ content }` | `{ id, role, content, timestamp }` |
| `/api/sessions/:sessionId/abort` | POST | 停止执行 | - | `{ success: true }` |
| `/api/sessions/:sessionId/events` | GET | SSE 事件流 | - | SSE 流 |

### SSE 事件类型

| 事件类型 | 描述 | 数据结构 |
|---------|------|---------|
| `message_delta` | 消息流式更新 | `{ messageId, delta: string }` |
| `tool_call` | 工具调用开始 | `{ toolName, input }` |
| `tool_result` | 工具调用结果 | `{ toolName, output }` |
| `session_updated` | 会话状态更新 | `{ status: 'running' | 'idle' | 'stopped' }` |
| `error` | 错误发生 | `{ message }` |

## 数据库设计

### 表结构

#### projects 表
| 字段 | 类型 | 描述 |
|-----|------|------|
| `id` | TEXT | 项目 ID (主键) |
| `name` | TEXT | 项目名称 |
| `description` | TEXT | 项目描述 |
| `local_path` | TEXT | 本地文件夹路径 |
| `penpot_file_id` | TEXT | Penpot 文件 ID |
| `created_at` | DATETIME | 创建时间 |
| `updated_at` | DATETIME | 更新时间 |

#### sessions 表
| 字段 | 类型 | 描述 |
|-----|------|------|
| `id` | TEXT | 会话 ID (主键) |
| `project_id` | TEXT | 项目 ID (外键) |
| `name` | TEXT | 会话名称 |
| `opencode_session_id` | TEXT | OpenCode 会话 ID |
| `created_at` | DATETIME | 创建时间 |
| `updated_at` | DATETIME | 更新时间 |

#### messages 表
| 字段 | 类型 | 描述 |
|-----|------|------|
| `id` | TEXT | 消息 ID (主键) |
| `session_id` | TEXT | 会话 ID (外键) |
| `role` | TEXT | 角色 ('user' 或 'assistant') |
| `content` | TEXT | 消息内容 |
| `timestamp` | DATETIME | 时间戳 |

## 目录结构

```
/
├── src/
│   ├── app/                    # 前端 (现有)
│   └── server/                 # 新增加 BFF
│       ├── src/
│       │   ├── index.ts        # 入口
│       │   ├── app.ts          # Express 应用
│       │   ├── routes/         # API 路由
│       │   │   ├── projects.ts
│       │   │   ├── sessions.ts
│       │   │   └── messages.ts
│       │   ├── services/       # 业务逻辑
│       │   │   ├── opencode.ts # OpenCode SDK 集成
│       │   │   ├── project.ts  # 项目管理
│       │   │   └── session.ts  # 会话管理
│       │   ├── db/             # 数据库
│       │   │   ├── index.ts
│       │   │   └── schema.ts
│       │   └── types/          # TypeScript 类型
│       ├── package.json
│       └── tsconfig.json
└── ...
```

## 关键集成点

### OpenCode SDK 使用

```typescript
import { createOpencode } from "@opencode-ai/sdk";

// 初始化客户端
const { client } = await createOpencode({
  hostname: "127.0.0.1",
  port: 4096,
});

// 创建会话
const session = await client.session.create({
  directory: project.localPath,
});

// 发送消息
await client.session.prompt({
  sessionID: session.id,
  parts: [{ type: "text", text: userMessage }]
});

// 订阅事件
client.event.subscribe({
  directory: project.localPath
}, (event) => {
  // 转发到前端 SSE
});

// 停止执行
await client.session.abort({ sessionID: session.id });
```

### 前端状态管理

修改现有 `AIChat.tsx`，从 mock 数据切换为真实 API：
- 使用 `fetch` 调用 REST API
- 使用 `EventSource` 接收 SSE 事件
- 更新消息列表和会话状态

## OpenCode SDK 使用模式决策

### SDK API 选择
使用 `client.session`，而非 `client.session2`。

**原因**：
- SDK 类型定义显示 `client.session` getter 实际返回 `Session2` 类型
- `Session2` 是稳定版 API
- 避免未来版本中 `session2` 被移除的风险

### SDK 使用模式决策

**验证阶段（开发环境）**：使用模式 2 - `createOpencodeClient()`
- 快速验证，不需要管理 server 生命周期
- 假设 OpenCode server 已通过 CLI 独立运行

**生产环境**：使用模式 1 - `createOpencode()`
- 一体化部署，自动管理 server 生命周期
- 简化部署，减少运维复杂度
