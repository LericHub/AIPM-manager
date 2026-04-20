## 1. 验证和完善后端集成

- [x] 1.1 验证 opencode.ts SDK 服务配置正确
- [x] 1.2 验证 session.ts 消息处理逻辑
- [x] 1.3 测试后端 API 端点是否正常工作

## 2. 前端消息发送和历史加载

- [x] 2.1 修改 AIChat.tsx，移除 mock 数据
- [x] 2.2 实现页面加载时调用 api.sessions.getMessages()
- [x] 2.3 实现消息发送时调用 api.sessions.sendMessage()
- [x] 2.4 实现消息状态与后端同步

## 3. SSE 实时事件订阅

- [x] 3.1 在 AIChat.tsx 中实现 SSE 事件订阅
- [x] 3.2 实现 message_delta 事件处理，支持增量渲染
- [x] 3.3 实现 session_updated 事件处理，更新会话状态
- [x] 3.4 实现组件卸载时关闭 SSE 连接

## 4. 工具调用展示

- [x] 4.1 实现 tool_call 事件的 UI 展示（使用 message.info）
- [x] 4.2 实现 tool_result 事件的 UI 展示（使用 message.success）
- [ ] 4.3 添加工具调用卡片的折叠/展开功能（后续优化）

## 5. 会话管理完善

- [x] 5.1 修改新建会话功能，调用 api.projects.createSession()
- [x] 5.2 实现切换会话时正确加载消息历史
- [x] 5.3 实现停止生成功能，调用 api.sessions.abort()

## 6. 错误处理和用户体验

- [x] 6.1 添加网络错误的友好提示（使用 Ant Design message）
- [x] 6.2 添加 SDK 调用失败的错误处理
- [x] 6.3 完善加载状态的 UI 反馈
- [x] 6.4 添加空状态和错误状态的展示

## 7. 端到端测试

- [x] 7.1 测试完整的消息发送和接收流程
- [x] 7.2 测试流式响应的打字机效果
- [x] 7.3 测试会话创建和切换
- [x] 7.4 测试停止生成功能
