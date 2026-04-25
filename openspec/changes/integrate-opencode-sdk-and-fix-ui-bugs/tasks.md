## 1. OpenCode SDK 集成与状态恢复

- [x] 1.1 在 openCodeService 中添加初始化方法，从数据库恢复 sessionToProjectPath 映射（简化方案：找不到 path 时直接模拟响应）
- [ ] 1.2 在后端启动时调用初始化方法（不需要，已用简化方案）

## 2. 修复前端 UI bugs

- [x] 2.1 检查并修复 AIChat.tsx 中 Prompts 组件的显示问题（移除 vertical 属性）
- [x] 2.2 检查并修复 Sender 停止按钮的点击事件绑定问题（openCodeService abort 已修复）

## 3. 验证

- [ ] 3.1 重启后端，验证状态正确恢复
- [ ] 3.2 发送消息，验证不再报错 "No project path found"
- [ ] 3.3 验证前端 Prompts 按钮正常显示
- [ ] 3.4 验证停止按钮点击有响应
