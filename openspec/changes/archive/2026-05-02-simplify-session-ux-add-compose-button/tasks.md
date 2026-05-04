## 1. 后端压缩能力

- [x] 1.1 在 OpenCodeService 中新增 `composeSession(ocSessionId)` 方法
- [x] 1.2 在 SessionService 中新增 `composeSession(sessionId)` 方法
- [x] 1.3 在 sessions router 中新增 `POST /sessions/:id/compose` 路由

## 2. 前端 API 调整

- [x] 2.1 在 client.ts 中新增 `api.sessions.compose(sessionId)`

## 3. 前端 AIChat 页面 - UI 简化

- [x] 3.1 移除左侧 Splitter 栏中的 Session 列表 UI（标题、新建按钮、session 列表）
- [x] 3.2 调整 Chat 区域布局，使用全宽

## 4. 前端 AIChat 页面 - 初始化逻辑

- [x] 4.1 修改 Session 加载逻辑：按 `updatedAt` desc 排序，其次 `createdAt` desc
- [x] 4.2 移除 handleNewSession 等 Session 切换相关逻辑
- [x] 4.3 初始化时若无 Session 则自动创建

## 5. 前端 AIChat 页面 - 压缩按钮

- [x] 5.1 在 Sender 区域附近新增「压缩上下文」按钮
- [x] 5.2 新增 `isCompacting` 状态，处理按钮 loading/disabled 状态
- [x] 5.3 实现 `handleCompose` 方法，调用 API
- [x] 5.4 成功/失败时显示相应的 Toast 提示

## 6. 验证与测试

- [x] 6.1 验证进入 Chat 页面自动选择最新 Session
- [x] 6.2 验证新项目/无 Session 时自动创建
- [x] 6.3 验证压缩按钮功能和反馈
