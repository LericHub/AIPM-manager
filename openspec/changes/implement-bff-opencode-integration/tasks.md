# Tasks: Implement BFF + OpenCode Integration

## Phase 1: BFF 项目搭建

- [x] 创建后端项目目录 `src/server/`
- [x] 初始化后端 package.json（Express、TypeScript、SQLite 等）
- [x] 配置 TypeScript（tsconfig.json）
- [x] 创建 Express 应用基础结构
- [x] 配置 CORS 中间件
- [x] 添加基础健康检查端点 `/health`

## Phase 2: 数据库层

- [x] 设计并创建数据库 schema（projects、sessions、messages 表）
- [x] 实现数据库连接和初始化
- [x] 创建数据库 CRUD 操作封装
- [x] 添加 seed 数据（用于测试）

## Phase 3: OpenCode 集成服务

- [x] 创建 OpenCode 服务 mock 实现（含 mock SDK）
- [x] 实现 OpenCode 客户端初始化
- [x] 封装 session2 API（创建、获取、提示、中止）
- [x] 实现事件订阅和转发机制
- [x] 错误处理和重试逻辑

## Phase 4: API 路由实现

- [x] 实现项目相关端点：
  - [x] `GET /api/projects/:projectId`
  - [x] `GET /api/projects/:projectId/sessions`
  - [x] `POST /api/projects/:projectId/sessions`
- [x] 实现会话相关端点：
  - [x] `GET /api/sessions/:sessionId`
  - [x] `GET /api/sessions/:sessionId/messages`
  - [x] `POST /api/sessions/:sessionId/messages`
  - [x] `POST /api/sessions/:sessionId/abort`
- [x] 实现 SSE 端点：
  - [x] `GET /api/sessions/:sessionId/events`

## Phase 5: 前端集成

- [x] 创建 API 客户端封装（src/app/api/）
- [ ] 修改 ProjectList.tsx 连接真实 API
- [ ] 修改 AIChat.tsx：
  - [ ] 连接会话消息 API
  - [ ] 实现 SSE 事件监听
  - [ ] 更新消息渲染逻辑（支持流式更新）
  - [ ] 实现停止执行功能
  - [ ] 加载状态和错误处理
- [ ] 移除 mock 数据依赖

## Phase 6: 测试与优化

- [ ] 端到端测试整个流程
- [ ] 测试会话创建和消息发送
- [ ] 测试停止执行功能
- [ ] 测试错误边界和异常处理
- [ ] 性能优化（消息渲染、事件处理）

## 依赖关系

```
Phase 1
  ↓
Phase 2
  ↓
Phase 3
  ↓
Phase 4
  ↓
Phase 5
  ↓
Phase 6
```

## 估算

| Phase | 估算时间 |
|-------|---------|
| Phase 1 | 1-2 小时 |
| Phase 2 | 1-2 小时 |
| Phase 3 | 2-3 小时 |
| Phase 4 | 2-3 小时 |
| Phase 5 | 2-3 小时 |
| Phase 6 | 1-2 小时 |
| **总计** | **9-15 小时** |
