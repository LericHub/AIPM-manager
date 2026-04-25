# AIPM-Manager 产品需求文档

## 1. 项目概述

### 1.1 产品背景

AIPM-Manager（AI 原型设计管理器）是一个 AI 驱动的原型设计管理平台，旨在通过 AI 能力自动化创建和管理设计项目。该系统集成了 OpenCode AI 引擎和 Penpot 设计工具，为产品团队提供从需求描述到原型生成的一站式解决方案。

### 1.2 核心价值主张

- **自动化工作区创建**：用户描述需求后自动生成完整的工作环境
- **AI 实时对话**：通过自然语言描述产品需求，AI 实时生成原型设计
- **设计工具集成**：与 Penpot 无缝对接，实时预览设计结果
- **项目会话管理**：支持多会话项目管理，跟踪 AI 对话历史

### 1.3 技术架构

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React 前端     │────▶│  Express 后端   │────▶│  OpenCode SDK  │
│   (端口 3000)   │     │   (端口 3001)   │     │  (端口 4096)   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                              │
                        ┌─────▼─────┐
                        │ SQLite   │
                        │ 数据库   │
                        └─────────┘
                              │
                        ┌─────▼─────┐
                        │ Penpot   │
                        │ API     │
                        └─────────┘
```

### 1.4 技术栈

- **前端**：React 18 + React Router + Ant Design X
- **后端**：Express + TypeScript
- **数据库**：SQLite（文件数据库）
- **AI 引擎**：OpenCode SDK v2
- **设计工具**：Penpot API

---

## 2. 功能需求

### 2.1 项目管理模块

#### 2.1.1 项目列表

- **功能描述**：展示用户所有设计项目的列表视图
- **入口路径**：`/`
- **UI 组件**：`ProjectList.tsx`
- **功能要点**：
  - 卡片式项目展示，包含缩略图、名称、更新时间
  - 搜索过滤（按名称模糊搜索）
  - 最近编辑排序
  - 悬停效果（显示"打开项目"按钮）
- **业务规则**：
  - 首次加载显示骨架屏
  - 空状态显示提示信息

#### 2.1.2 创建项目

- **功能描述**：创建新的设计项目
- **触发方式**：点击"新建项目"按钮，填写项目名称
- **后端 API**：`POST /api/projects`
- **自动初始化**（创建时同步执行）：
  1. 创建本地工作区目录（`~/AIPM-Workspaces/{projectId}`）
  2. 创建 OpenCode 会话
  3. 在 Penpot 创建项目和文件
  4. 创建默认会话（Session 1）
- **错误回滚**：若 Penpot 创建失败，删除已创建的 Penpot 资源
- **后端服务**：`src/server/src/services/project.ts`

#### 2.1.3 删除项目

- **功能描述**：删除指定项目及其所有关联资源
- **后端 API**：`DELETE /api/projects/:projectId`
- **级联删除**：
  1. 删除 Penpot 项目
  2. 删除本地工作区目录
  3. 级联删除所有会话和消息

### 2.2 AI 对话模块

#### 2.2.1 AI 聊天界面

- **功能描述**：项目内的 AI 对话界面
- **入口路径**：`/project/:projectId`
- **UI 组件**：`AIChat.tsx`
- **界面布局**：
  - 左侧（45%）：聊天区域
  - 右侧（55%）：Penpot 预览区
- **功能要点**：
  - 顶部导航栏（面包屑、项目名称、Penpot 跳转按钮）
  - 聊天消息列表（用户/助手消息）
  - 工具调用面板（可折叠）
  - 消息输入框 + 压缩上下文按钮

#### 2.2.2 发送消息

- **功能描述**：向 AI 发送消息并获取响应
- **触发方式**：输入框回车发送
- **后端 API**：`POST /api/sessions/:sessionId/messages`
- **SSE 事件类型**：
  - `message_delta`：流式文本内容
  - `message_completed`：消息完成
  - `tool_call`：工具调用开始
  - `tool_result`：工具调用完成
  - `session_updated`：会话状态更新
  - `error`：错误事件
- **可选功能**：
  - Shift+Enter 换行
  - 支持快速建议词

#### 2.2.3 中断生成

- **功能描述**：中断正在进行的 AI 生成
- **触发方式**：点击"停止"按钮
- **后端 API**：`POST /api/sessions/:sessionId/abort`
- **UI 反馈**：显示"已停止生成"

#### 2.2.4 压缩上下文

- **功能描述**：压缩会话上下文以继续对话
- **触发方式**：点击"压缩上下文"按钮
- **后端 API**：`POST /api/sessions/:sessionId/compose`
- **UI 反馈**：显示"上下文已压缩"

#### 2.2.5 建议词

- **功能描述**：预设的快速输入模板
- **默认值**：
  - "帮我设计一个电商 App 首页，包含 Banner、分类和推荐商品"
  - "创建一个登录/注册页面，风格简洁现代"
  - "设计一个数据看板页面，展示销售额和用户增长"
  - "帮我优化当前页面的用户体验和视觉层次"

### 2.3 Penpot 集成模块

#### 2.3.1 获取设计文件链接

- **功能描述**：获取项目关联的 Penpot 文件访问链接
- **后端 API**：`GET /api/projects/:projectId/penpot-url`
- **生成规则**：`{penpotBaseUrl}/#/workspace?team-id={teamId}&file-id={fileId}`

#### 2.3.2 内嵌预览

- **功能描述**：在聊天界面右侧嵌入 Penpot 文件
- **实现方式**：iframe 内嵌
- **权限控制**：使用 sandbox 属性限制权限

---

## 3. 数据模型

### 3.1 数据库表结构

#### 3.1.1 projects 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PRIMARY KEY | 项目 ID |
| name | TEXT NOT NULL | 项目名称 |
| description | TEXT | 项目描述 |
| workspace_path | TEXT NOT NULL | 本地工作区路径 |
| opencode_project_id | TEXT | OpenCode 项目 ID |
| penpot_project_id | TEXT | Penpot 项目 ID |
| penpot_file_id | TEXT | Penpot 文件 ID |
| penpot_team_id | TEXT | Penpot 团队 ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

#### 3.1.2 sessions 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PRIMARY KEY | 会话 ID |
| project_id | TEXT NOT NULL | 所属项目 ID |
| name | TEXT NOT NULL | 会话名称 |
| opencode_session_id | TEXT | OpenCode 会话 ID |
| provider_id | TEXT | AI 服务商 ID |
| model_id | TEXT | 模型 ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

#### 3.1.3 messages 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PRIMARY KEY | 消息 ID |
| session_id | TEXT NOT NULL | 所属会话 ID |
| role | TEXT CHECK('user'/'assistant') | 消息角色 |
| content | TEXT NOT NULL | 消息内容 |
| timestamp | DATETIME | 时间戳 |

### 3.2 索引

- `idx_sessions_project_id` ON sessions(project_id)
- `idx_messages_session_id` ON messages(session_id)

---

## 4. API 接口规范

### 4.1 项目接口

| 方法 | 路径 | 功能 |
|------|------|------|
| GET | /api/projects | 获取项目列表 |
| GET | /api/projects/:projectId | 获取项目详情 |
| POST | /api/projects | 创建项目 |
| DELETE | /api/projects/:projectId | 删除项目 |
| GET | /api/projects/:projectId/sessions | 获取项目会话列表 |
| POST | /api/projects/:projectId/sessions | 创建新会话 |
| GET | /api/projects/:projectId/penpot-url | 获取 Penpot URL |

### 4.2 会话接口

| 方法 | 路径 | 功能 |
|------|------|------|
| GET | /api/sessions/:sessionId | 获取会话详情 |
| GET | /api/sessions/:sessionId/messages | 获取消息列表 |
| POST | /api/sessions/:sessionId/messages | 发送消息 |
| GET | /api/sessions/:sessionId/model | 获取当前模型 |
| PUT | /api/sessions/:sessionId/model | 设置模型 |
| POST | /api/sessions/:sessionId/compose | 压缩上下文 |
| POST | /api/sessions/:sessionId/abort | 中断生成 |
| GET | /api/sessions/:sessionId/events | SSE 事件流 |

---

## 5. 依赖环境

### 5.1 环境变量

#### 5.1.1 Penpot 配置

| 变量 | 说明 |
|------|------|
| PENPOT_BASE_URL | Penpot 服务地址 |
| PENPOT_ACCESS_TOKEN | Penpot 访问令牌 |
| PENPOT_TEAM_ID | Penpot 团队 ID |

### 5.2 外部服务

- **OpenCode SDK**（localhost:4096）：AI 对话引擎
- **Penpot API**：设计文件管理

---

## 6. 非功能性需求

### 6.1 性能要求

- 页面首次加载时间 < 3 秒
- API 响应时间 < 2 秒
- SSE 连接保持活跃

### 6.2 可用性

- 网络断开时提示错误信息
- 服务不可用时显示降级提示
- 加载状态显示骨架屏

### 6.3 安全

- API 请求包含 Content-Type 头
- Penpot 访问令牌不泄露
- iframe 使用 sandbox 限制

---

## 7. 附录

### 7.1 SSE 事件类型定义

```typescript
type SSEEventType =
  | "message_delta"        // 文本流式输出
  | "message_completed"    // 消息完成
  | "tool_call"           // 工具调用开始
  | "tool_result"         // 工具调用完成
  | "session_updated"     // 会话状态更新
  | "session_diff"       // 文件变更
  | "reasoning_delta"    // 推理过程
  | "step_start"         // 步骤开始
  | "step_finish"       // 步骤完成
  | "file_change"       // 文件变更（含 AI 生成的代码/设计修改）
  | "subtask_start"     // 子任务开始
  | "agent_switch"     // Agent 切换
  | "context_compaction" // 上下文压缩
  | "error";          // 错误事件
```

### 7.2 目录结构

```
src/
├── app/                    # React 前端
│   ├── api/
│   │   └── client.ts      # API 客户端
│   ├── pages/
│   │   ├── AIChat.tsx          # AI 聊天页面
│   │   └── ProjectList.tsx   # 项目列表页面
│   ├── routes.tsx           # 路由配置
│   └── App.tsx              # 应用入口
├── server/
│   └── src/
│       ├── db/
│       │   ├── schema.ts    # 数据库 Schema
│       │   └── index.ts     # 数据库操作
│       ├── routes/
│       │   ├── projects.ts  # 项目路由
│       │   └── sessions.ts  # 会话路由
│       ├── services/
│       │   ├── project.ts     # 项目服务
│       │   ├── session.ts    # 会话服务
│       │   ├── opencode.ts   # OpenCode 服务
│       │   └── penpot.ts     # Penpot 服务
│       ├── types/
│       │   └── index.ts     # 类型定义
│       └── app.ts            # Express 应用
└── main.tsx              # 前端入口
```

### 7.3 版本信息

- 最后更新：2026-04-24
- 状态：开发中