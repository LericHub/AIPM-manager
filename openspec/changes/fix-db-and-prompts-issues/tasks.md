## 1. 切换到 SQLite 数据库

- [x] 1.1 更新 session.ts，将导入从 index-memory.ts 改为 index.ts
- [x] 1.2 更新 project.ts，将导入从 index-memory.ts 改为 index.ts

## 2. 修复前端 Prompts 组件

- [x] 2.1 检查 AIChat.tsx 中 Prompts 组件的使用方式
- [x] 2.2 修复 Prompts 组件的显示问题

## 3. 验证

- [ ] 3.1 重启后端服务，验证数据持久化
- [ ] 3.2 创建新会话并发送消息，验证不报错 "No project path found"
- [ ] 3.3 验证前端 Prompts 按钮正常显示
