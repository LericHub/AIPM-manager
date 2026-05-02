# 系统架构

## 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        Architecture                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐      ┌──────────────┐      ┌──────────────┐   │
│  │   Browser    │─────▶│   Express    │─────▶│  OpenCode   │   │
│  │  (Vite :5173)│      │   BFF        │      │    SDK      │   │
│  └──────────────┘      │  (:3001)     │      └──────────────┘   │
│                        └──────┬───────┘                           │
│                               │                                   │
│                    ┌──────────┼──────────┐                      │
│                    ▼                     ▼                      │
│              ┌──────────┐          ┌──────────┐                 │
│              │  SQLite  │          │  Penpot  │                 │
│              │    DB    │          │   API   │                 │
│              └──────────┘          └──────────┘                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## 技术栈

| 层级 | 技术选择 | 说明 |
|------|---------|------|
| 前端 | React 18 + TypeScript + Vite | 单页应用 |
| 路由 | React Router v7 | 页面导航 |
| UI 组件 | Ant Design X | AI 对话组件 |
| 样式 | Tailwind CSS | 原子化 CSS |
| 后端 | Express + TypeScript | BFF 层 |
| 数据库 | SQLite + better-sqlite3 | 轻量级本地存储 |
| AI 集成 | @opencode-ai/sdk | AI 推理和 Agent |
| 设计工具 | Penpot API | 原型设计平台 |

## 组件交互

### 前端请求流程

1. 用户在浏览器操作（创建项目、发送消息等）
2. 前端调用 BFF API（`/api/*`）
3. BFF 处理业务逻辑
4. BFF 调用外部服务（OpenCode SDK、Penpot API）
5. BFF 存储数据到 SQLite
6. 响应返回前端

### SSE 事件流

会话消息采用 Server-Sent Events 推送：

```
Browser ──GET /api/sessions/:id/events──▶ Express
                                              │
                                              ▼
                                        OpenCode SDK
                                              │
                                              ▼
◀───────── event: message_delta ──────────────
◀───────── event: tool_call ──────────────────
◀───────── event: tool_result ───────────────
◀───────── event: session_updated ────────────
```

## 目录结构

```
src/
├── app/                    # 前端 React 应用
│   ├── pages/
│   │   ├── AIChat.tsx      # AI 对话页
│   │   └── ProjectList.tsx # 项目列表页
│   ├── components/
│   │   ├── FileTree.tsx    # 文件树组件
│   │   ├── PRDPreview.tsx  # PRD 预览组件
│   │   ├── WireframeEditor.tsx # 线框图编辑
│   │   └── ChatFileCard.tsx # 聊天文件卡片
│   └── api/                # API 客户端
│
└── server/                 # Express BFF
    └── src/
        ├── routes/         # API 路由
        ├── services/       # 业务逻辑
        ├── db/            # 数据库层
        └── logger/         # 日志模块
```

## 数据流

### 项目创建流程

```
用户点击"新建项目"
       │
       ▼
前端 POST /api/projects
       │
       ▼
BFF 执行创建流程：
  1. 创建 Workspace 目录
  2. 并行：
     - 初始化 OpenCode 项目
     - 创建 Penpot 项目
  3. 写入 SQLite
  4. 创建默认 Session
       │
       ▼
返回项目信息给前端
```

### 会话消息流程

```
用户输入消息
       │
       ▼
POST /api/sessions/:id/messages
       │
       ▼
BFF 转发给 OpenCode SDK
       │
       ▼
订阅 SSE 事件流
       │
       ├── message_delta: 增量消息
       ├── tool_call: 工具调用
       ├── tool_result: 工具结果
       └── session_updated: 状态更新
       │
       ▼
保存消息到 SQLite
```

## 部署架构

当前为开发模式：

- **前端**: Vite 开发服务器（端口 5173）
- **后端**: tsx watch 实时编译（端口 3001）
- **数据库**: SQLite 文件（`src/server/data/*.db`）

生产部署时：
- 前端 build 为静态文件
- 后端编译为 JS 后运行
- 数据库文件持久化
