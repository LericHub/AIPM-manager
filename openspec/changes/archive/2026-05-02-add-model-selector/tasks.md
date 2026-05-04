
## 1. 后端 API 扩展

- [x] 1.1 在 `sessions.ts` 路由中添加 `PUT /api/sessions/:sessionId/model` 接口
- [x] 1.2 在 `sessions.ts` 路由中添加 `GET /api/sessions/:sessionId/model` 接口（可选）

## 2. 前端 API 层

- [x] 2.1 在 `client.ts` 中添加 ModelProvider 和 ModelsResponse 类型定义
- [x] 2.2 在 `client.ts` 中添加 `api.models.list()` 方法
- [x] 2.3 在 `client.ts` 中添加 `api.sessions.setModel()` 方法
- [x] 2.4 在 `client.ts` 中添加 `api.sessions.getModel()` 方法（可选）

## 3. 前端状态管理和逻辑

- [x] 3.1 在 AIChat.tsx 中添加 models, selectedProviderId, selectedModelId 状态
- [x] 3.2 实现加载模型列表的 useEffect
- [x] 3.3 实现模型选择和保存逻辑
- [x] 3.4 实现模型验证和回退逻辑

## 4. 前端 UI 重构

- [x] 4.1 重构输入区域布局，添加操作栏容器
- [x] 4.2 实现模型选择 Select 组件
- [x] 4.3 移动"压缩上下文"按钮到操作栏右侧
- [x] 4.4 添加操作栏样式（浅灰色背景等）

## 5. 测试和验证

- [x] 5.1 测试模型选择和保存功能
- [x] 5.2 测试会话重新加载时模型恢复功能
- [x] 5.3 测试模型验证和回退逻辑
- [x] 5.4 验证 UI 布局符合设计稿要求
