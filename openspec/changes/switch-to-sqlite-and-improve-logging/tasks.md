## 1. 数据库切换

- [x] 1.1 修改 `src/server/src/services/session.ts` 的导入，从 `index-memory.ts` 改为 `index.ts`
- [x] 1.2 确保 `data/` 目录存在，SQLite 数据库能正常创建
- [x] 1.3 重启后端验证数据持久化

## 2. 日志优化

- [x] 2.1 确认 `sendMessage` 函数中的调试日志已添加
- [x] 2.2 确认 `subscribeToSessionEvents` 函数中的调试日志已添加
- [x] 2.3 确认 `opencode.ts` 中的模拟响应日志已添加
- [x] 2.4 测试发送消息，验证日志输出正常

## 3. Session 自动补全

- [x] 3.1 确认 `sendMessage` 自动创建缺失的 opencodeSessionId
- [x] 3.2 确认 `subscribeToSessionEvents` 自动创建缺失的 opencodeSessionId
- [x] 3.3 确认 seed 数据时初始 session 有 opencodeSessionId
- [x] 3.4 测试发送消息，验证能收到模拟响应

## 4. 前端调试

- [x] 4.1 确认前端 SSE 订阅的调试日志已添加
- [x] 4.2 确认前端 SSE 事件处理的调试日志已添加
- [x] 4.3 测试前端与后端的连接，验证消息正常显示
