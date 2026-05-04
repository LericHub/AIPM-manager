
## Why

用户需要能够选择不同的 AI 模型来进行原型设计对话。目前界面没有模型选择功能，也没有按照设计稿调整输入框的布局。添加模型选择器可以让用户根据需求选择合适的模型，并记住用户的选择。

## What Changes

- 新增模型列表获取 API
- 新增会话模型设置 API
- 前端新增模型选择下拉框（使用 Ant Design Select）
- 重构输入框布局，将模型选择器和压缩上下文按钮放在同一行的操作栏中
- 模型选择状态保存到会话中，下次进入自动加载

## Capabilities

### New Capabilities
- `model-selection`: 模型选择和管理功能，包括获取模型列表、设置会话模型、状态持久化

### Modified Capabilities
（无，现有功能的需求没有变化，只是新增 UI 和 API）

## Impact

- **后端**: `src/server/src/routes/sessions.ts` - 新增模型设置路由
- **后端**: `src/server/src/routes/models.ts` - 已有，无需改动
- **前端**: `src/app/api/client.ts` - 新增模型 API 方法
- **前端**: `src/app/pages/AIChat.tsx` - 重构输入区域 UI，添加模型选择逻辑
- **数据库**: `sessions` 表已有 `provider_id` 和 `model_id` 字段，无需改动

