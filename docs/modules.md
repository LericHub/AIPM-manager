# 模块设计

## 前端模块

### 页面模块

#### AIChat.tsx
**路径**: `src/app/pages/AIChat.tsx`
**功能**: AI 对话界面
**职责**:
- 聊天消息展示和输入
- SSE 事件订阅和渲染
- 工具调用面板展示
- Penpot 画布嵌入

#### ProjectList.tsx
**路径**: `src/app/pages/ProjectList.tsx`
**功能**: 项目列表页
**职责**:
- 项目卡片展示
- 新建项目弹窗
- 项目搜索和过滤

### 组件模块

#### FileTree.tsx
**路径**: `src/app/components/FileTree.tsx`
**功能**: 工作区文件树
**职责**:
- 展示项目工作区文件结构
- 文件夹展开/折叠
- 文件图标和名称展示

#### PRDPreview.tsx
**路径**: `src/app/components/PRDPreview.tsx`
**功能**: PRD 文档预览
**职责**:
- Markdown 渲染
- 文档导航
- 预览/编辑模式切换

#### WireframeEditor.tsx
**路径**: `src/app/components/WireframeEditor.tsx`
**功能**: 线框图编辑
**职责**:
- tldraw 画布集成
- AI 生成内容渲染

#### ChatFileCard.tsx
**路径**: `src/app/components/ChatFileCard.tsx`
**功能**: 聊天中的文件卡片
**职责**:
- 文件消息展示
- 下载/预览操作

### API 模块

**路径**: `src/app/api/`
**功能**: BFF API 客户端
**职责**:
- RESTful API 调用封装
- SSE 事件处理
- 错误处理和重试

---

## 后端模块

### 路由模块

#### projects.ts
**路径**: `src/server/src/routes/projects.ts`
**功能**: 项目相关路由
**端点**:
| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/projects` | GET | 获取项目列表 |
| `/api/projects` | POST | 创建项目 |
| `/api/projects/:projectId` | GET | 获取单个项目 |
| `/api/projects/:projectId/sessions` | GET | 获取项目会话 |
| `/api/projects/:projectId/sessions` | POST | 创建会话 |

#### sessions.ts
**路径**: `src/server/src/routes/sessions.ts`
**功能**: 会话相关路由
**端点**:
| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/sessions/:sessionId` | GET | 获取会话详情 |
| `/api/sessions/:sessionId/messages` | GET | 获取消息历史 |
| `/api/sessions/:sessionId/messages` | POST | 发送消息 |
| `/api/sessions/:sessionId/abort` | POST | 中止会话 |
| `/api/sessions/:sessionId/events` | GET | SSE 事件流 |

#### files.ts
**路径**: `src/server/src/routes/files.ts`
**功能**: 文件操作路由
**端点**:
| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/projects/:projectId/files` | GET | 获取文件列表 |
| `/api/projects/:projectId/files/*` | GET | 读取文件 |
| `/api/projects/:projectId/files/*` | POST | 写入文件 |
| `/api/projects/:projectId/files/*` | DELETE | 删除文件 |

#### models.ts
**路径**: `src/server/src/routes/models.ts`
**功能**: AI 模型配置路由

### 服务模块

#### project.ts
**路径**: `src/server/src/services/project.ts`
**功能**: 项目业务逻辑
**职责**:
- 项目 CRUD
- Workspace 目录创建
- OpenCode/Penpot 初始化协调

#### session.ts
**路径**: `src/server/src/services/session.ts`
**功能**: 会话业务逻辑
**职责**:
- 会话 CRUD
- 消息存储
- SSE 事件订阅管理

#### opencode.ts
**路径**: `src/server/src/services/opencode.ts`
**功能**: OpenCode SDK 集成
**职责**:
- SDK 初始化
- 会话管理
- 消息转发
- 事件流处理

#### penpot.ts
**路径**: `src/server/src/services/penpot.ts`
**功能**: Penpot API 集成
**职责**:
- 项目/文件创建
- 设计操作 API 调用

#### file.ts
**路径**: `src/server/src/services/file.ts`
**功能**: 工作区文件操作
**职责**:
- 文件读写
- 目录遍历
- 安全路径验证（防止路径穿越）

### 数据库模块

#### index.ts
**路径**: `src/server/src/db/index.ts`
**功能**: SQLite 数据库操作
**职责**:
- 数据库连接
- CRUD 操作封装
- 事务管理

#### schema.ts
**路径**: `src/server/src/db/schema.ts`
**功能**: 数据库表结构
**表**:
- `projects`: 项目表
- `sessions`: 会话表
- `messages`: 消息表

### 日志模块

**路径**: `src/server/src/logger/`
**功能**: Winston 日志封装
**职责**:
- 分级日志（info, warn, error）
- 日志格式化
- 文件输出

---

## 模块依赖关系

```
routes/
  ├── projects.ts ──────────▶ services/project.ts
  ├── sessions.ts ──────────▶ services/session.ts
  ├── files.ts ─────────────▶ services/file.ts
  │                              │
  │                              ▼
  │                         db/index.ts
  │
  └── models.ts

services/
  ├── project.ts ────────────▶ services/opencode.ts
  │                              services/penpot.ts
  │
  ├── session.ts ────────────▶ services/opencode.ts
  │                              db/index.ts
  │
  └── opencode.ts ───────────▶ (外部 OpenCode SDK)
```
