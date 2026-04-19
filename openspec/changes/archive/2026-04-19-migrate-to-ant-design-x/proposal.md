## Why

当前项目使用多个 UI 组件库（TDesign、Radix UI、shadcn/ui）和 Tailwind CSS，造成技术栈碎片化和维护成本增加。需要统一迁移到 Ant Design X + Ant Design，获得完整的 AI 界面解决方案和企业级设计系统支持。

## What Changes

- **BREAKING** 移除 TDesign React、Radix UI、shadcn/ui、Tailwind CSS
- **BREAKING** 移除 Lucide React，改用 @ant-design/icons
- 引入 Ant Design 6.x 作为基础 UI 组件库
- 引入 Ant Design X 2.x 作为 AI 界面解决方案
- 使用蚂蚁蓝 (#1677ff) 作为主色调
- 重写 ProjectList.tsx，使用 Ant Design 组件
- 重写 AIChat.tsx，使用 Ant Design X AI 组件
- 保留 API 客户端 (client.ts) 不变
- 保留 React Router 7 不变

## Capabilities

### New Capabilities

- `ant-design-x-integration`: 集成 Ant Design X AI 界面组件，提供 Welcome、Conversation、QuickCommands、LoadingProgress、Results 等 AI 场景专用组件
- `ant-design-migration`: 从 TDesign + Tailwind 迁移到 Ant Design 设计系统

### Modified Capabilities

（无，仅实现层面变更，不改变功能需求）

## Impact

- **前端代码**: ProjectList.tsx、AIChat.tsx、main.tsx、App.tsx
- **依赖**: 移除 tdesign-react、@radix-ui/*、lucide-react、tailwindcss、@tailwindcss/vite；新增 antd、@ant-design/x、@ant-design/icons
- **样式**: 完全移除 Tailwind CSS，改用 Ant Design CSS-in-JS 方案
- **主题**: 主色调从 #0052D9（腾讯蓝）变更为 #1677ff（蚂蚁蓝）
- **用户体验**: 保持原有功能，仅更换 UI 组件实现，使用 Ant Design X 增强 AI 聊天体验
