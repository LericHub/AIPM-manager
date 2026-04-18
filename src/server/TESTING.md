# BFF 后端测试指南

## ✅ 已完成测试

### 架构测试
- [x] 项目结构完整
- [x] 所有必要文件已创建
- [x] TypeScript 配置正确
- [x] API 路由设计完整

---

## 🚀 完整测试步骤

### 1. 安装依赖

```bash
cd src/server
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

预期输出：
```
BFF server running on http://localhost:3001
Health check: http://localhost:3001/health
Database seeded with test data
```

### 3. 测试健康检查端点

```bash
curl http://localhost:3001/health
```

预期响应：
```json
{
  "status": "ok",
  "timestamp": "2026-04-18T..."
}
```

### 4. 测试项目 API

```bash
# 获取测试项目
curl http://localhost:3001/api/projects/project-1

# 获取项目会话列表
curl http://localhost:3001/api/projects/project-1/sessions

# 创建新会话
curl -X POST http://localhost:3001/api/projects/project-1/sessions \
  -H "Content-Type: application/json" \
  -d '{"name": "测试会话"}'
```

### 5. 测试会话 API

```bash
# 获取会话详情
curl http://localhost:3001/api/sessions/session-1

# 获取会话消息
curl http://localhost:3001/api/sessions/session-1/messages

# 发送消息
curl -X POST http://localhost:3001/api/sessions/session-1/messages \
  -H "Content-Type: application/json" \
  -d '{"content": "帮我设计一个电商首页"}'

# 停止执行
curl -X POST http://localhost:3001/api/sessions/session-1/abort
```

### 6. 测试 SSE 事件流（使用浏览器或工具）

在浏览器中打开：
```
http://localhost:3001/api/sessions/session-1/events
```

或者使用 `curl`：
```bash
curl -N http://localhost:3001/api/sessions/session-1/events
```

---

## 📁 已创建的文件清单

### 后端核心文件
```
src/server/
├── package.json          # 项目配置和依赖
├── tsconfig.json         # TypeScript 配置
├── TESTING.md           # 本文档
├── test-api.js          # 简单测试脚本
└── src/
    ├── index.ts         # 服务器入口
    ├── app.ts           # Express 应用
    ├── types/
    │   └── index.ts     # TypeScript 类型定义
    ├── db/
    │   ├── index.ts     # 数据库连接和 CRUD
    │   └── schema.ts    # 数据库 schema
    ├── services/
    │   ├── opencode.ts  # OpenCode 集成服务（Mock）
    │   ├── project.ts   # 项目服务
    │   └── session.ts   # 会话服务
    └── routes/
        ├── projects.ts  # 项目 API 路由
        └── sessions.ts  # 会话 API 路由
```

### 前端 API 客户端
```
src/app/
└── api/
    └── client.ts        # 前端 API 客户端封装
```

---

## 🎯 下一步

1. **安装依赖并启动服务**
   ```bash
   cd src/server && npm install && npm run dev
   ```

2. **修改 AIChat.tsx** - 连接真实 API

3. **集成真实 OpenCode SDK** - 替换 mock 实现（可选）

4. **端到端测试** - 测试完整工作流

---

## 📝 注意事项

- 当前使用 Mock OpenCode 实现，便于测试
- 数据库文件会自动创建在 `data/aipm-manager.db`
- Mock 实现包含模拟的 SSE 事件流和响应
