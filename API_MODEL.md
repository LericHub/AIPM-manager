# AIPM Manager - API 端点与数据模型文档

## 目录
- [通用响应格式](#通用响应格式)
- [数据模型定义](#数据模型定义)
- [API 端点详情](#api-端点详情)
- [SSE 事件类型](#sse-事件类型)

---

## 通用响应格式

### 成功响应
```json
{
  "id": "xxx",
  "name": "xxx",
  ...
}
```

### 错误响应
```json
{
  "error": "Error message description"
}
```

---

## 数据模型定义

### Project (项目)
```typescript
interface Project {
  id: string;                    // 项目唯一标识
  name: string;                  // 项目名称
  description: string;           // 项目描述
  workspacePath: string;         // 本地 Workspace 目录路径
  opencodeProjectId: string;     // OpenCode 项目 ID
  penpotFileId: string;          // Penpot 文件 ID
  createdAt: string;             // 创建时间 (ISO 8601)
  updatedAt: string;             // 更新时间 (ISO 8601)
}
```

### Session (会话)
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

### ChatMessage (聊天消息)
```typescript
interface ChatMessage {
  id: string;                    // 消息唯一标识
  sessionId: string;             // 所属会话 ID
  role: "user" | "assistant";    // 消息角色
  content: string;               // 消息内容
  timestamp: string;             // 时间戳 (ISO 8601)
}
```

### SSEEvent (SSE 事件)
```typescript
interface SSEEvent {
  type: SSEEventType;            // 事件类型
  data: Record&lt;string, unknown&gt;; // 事件数据
}
```

---

## API 端点详情

### 1. 健康检查
**端点**: `GET /health`

**请求**: 无参数

**响应示例**:
```json
{
  "status": "ok",
  "timestamp": "2026-04-18T12:34:56.789Z"
}
```

---

### 2. API 信息
**端点**: `GET /`

**请求**: 无参数

**响应示例**:
```json
{
  "name": "AIPM Manager BFF",
  "version": "0.1.0",
  "status": "running"
}
```

---

### 3. 获取单个项目
**端点**: `GET /api/projects/:projectId`

**路径参数**:
- `projectId` (string) - 项目 ID

**响应示例**:
```json
{
  "id": "project-1",
  "name": "电商 App 原型",
  "description": "一个电商应用的原型设计项目",
  "workspacePath": "/Users/bytealiez/AIPM-Workspaces/project-1",
  "opencodeProjectId": "oc-project-123",
  "penpotFileId": "penpot-file-123",
  "createdAt": "2026-04-18T10:00:00.000Z",
  "updatedAt": "2026-04-18T12:00:00.000Z"
}
```

**错误响应 (404)**:
```json
{
  "error": "Project not found"
}
```

---

### 4. 获取项目的会话列表
**端点**: `GET /api/projects/:projectId/sessions`

**路径参数**:
- `projectId` (string) - 项目 ID

**响应示例**:
```json
[
  {
    "id": "session-1",
    "projectId": "project-1",
    "name": "首页设计会话",
    "opencodeSessionId": "oc-session-1234567890",
    "createdAt": "2026-04-18T10:30:00.000Z",
    "updatedAt": "2026-04-18T12:30:00.000Z"
  }
]
```

---

### 5. 创建新项目会话
**端点**: `POST /api/projects/:projectId/sessions`

**路径参数**:
- `projectId` (string) - 项目 ID

**请求体**:
```json
{
  "name": "新会话名称"  // 可选，默认为 "新会话"
}
```

**响应示例 (201)**:
```json
{
  "id": "session-1234567890",
  "projectId": "project-1",
  "name": "新会话名称",
  "opencodeSessionId": "oc-session-1234567890",
  "createdAt": "2026-04-18T12:34:56.789Z",
  "updatedAt": "2026-04-18T12:34:56.789Z"
}
```

---

### 6. 获取会话详情
**端点**: `GET /api/sessions/:sessionId`

**路径参数**:
- `sessionId` (string) - 会话 ID

**响应示例**:
```json
{
  "id": "session-1",
  "projectId": "project-1",
  "name": "首页设计会话",
  "opencodeSessionId": "oc-session-1234567890",
  "createdAt": "2026-04-18T10:30:00.000Z",
  "updatedAt": "2026-04-18T12:30:00.000Z"
}
```

**错误响应 (404)**:
```json
{
  "error": "Session not found"
}
```

---

### 7. 获取会话消息
**端点**: `GET /api/sessions/:sessionId/messages`

**路径参数**:
- `sessionId` (string) - 会话 ID

**响应示例**:
```json
[
  {
    "id": "msg-1234567890",
    "sessionId": "session-1",
    "role": "user",
    "content": "帮我设计一个电商首页",
    "timestamp": "2026-04-18T12:00:00.000Z"
  },
  {
    "id": "msg-1234567891",
    "sessionId": "session-1",
    "role": "assistant",
    "content": "好的，我正在根据您的需求生成原型设计...",
    "timestamp": "2026-04-18T12:00:05.000Z"
  }
]
```

---

### 8. 发送消息
**端点**: `POST /api/sessions/:sessionId/messages`

**路径参数**:
- `sessionId` (string) - 会话 ID

**请求体**:
```json
{
  "content": "帮我设计一个电商首页"  // 必需
}
```

**响应示例 (201)**:
```json
{
  "id": "msg-1234567890",
  "sessionId": "session-1",
  "role": "assistant",
  "content": "好的，我正在根据您的需求生成原型设计...",
  "timestamp": "2026-04-18T12:34:56.789Z"
}
```

**错误响应 (400)**:
```json
{
  "error": "Content is required"
}
```

---

### 9. 中止会话
**端点**: `POST /api/sessions/:sessionId/abort`

**路径参数**:
- `sessionId` (string) - 会话 ID

**请求**: 无请求体

**响应示例**:
```json
{
  "success": true
}
```

---

### 10. SSE 事件流
**端点**: `GET /api/sessions/:sessionId/events`

**路径参数**:
- `sessionId` (string) - 会话 ID

**Content-Type**: `text/event-stream`

**响应格式** (SSE 流):
```
data: {"type":"session_updated","data":{"status":"running"}}

data: {"type":"tool_call","data":{"toolName":"design","input":"..."))

data: {"type":"message_delta","data":{"messageId":"msg-123","delta":"..."}}

data: {"type":"session_updated","data":{"status":"idle"}}
```

---

## SSE 事件类型

### SSEEventType
```typescript
type SSEEventType =
  | "message_delta"    // 消息增量更新
  | "tool_call"        // 工具调用
  | "tool_result"      // 工具结果
  | "session_updated"  // 会话状态更新
  | "error";           // 错误
```

### 事件详情

#### 1. message_delta
```json
{
  "type": "message_delta",
  "data": {
    "messageId": "msg-1234567890",
    "delta": "好的，我正在..."
  }
}
```

#### 2. tool_call
```json
{
  "type": "tool_call",
  "data": {
    "toolName": "design",
    "input": "帮我设计一个电商首页"
  }
}
```

#### 3. tool_result
```json
{
  "type": "tool_result",
  "data": {
    "toolName": "design",
    "output": {...}
  }
}
```

#### 4. session_updated
```json
{
  "type": "session_updated",
  "data": {
    "status": "running" | "idle" | "stopped"
  }
}
```

#### 5. error
```json
{
  "type": "error",
  "data": {
    "message": "错误描述"
  }
}
```

---

## 缺失的端点 (待实现)

| 端点 | 方法 | 功能 | 优先级 |
|------|------|------|--------|
| `/api/projects/:projectId` | `PUT` | 更新项目信息 | 🟡 中 |
| `/api/projects/:projectId` | `DELETE` | 删除项目 | 🟡 中 |

