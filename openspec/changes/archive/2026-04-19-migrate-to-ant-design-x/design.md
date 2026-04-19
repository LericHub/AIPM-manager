## Context

当前项目前端使用混合使用多个 UI 组件库（TDesign React、Radix UI、shadcn/ui）和 Tailwind CSS，导致技术栈碎片化、维护成本增加、设计语言不统一。项目有两个主要页面：ProjectList（项目列表）和 AIChat（AI 聊天界面）。API 客户端使用纯 TypeScript 实现，与 UI 层完全解耦。

## Goals / Non-Goals

**Goals:**
- 统一使用 Ant Design 6.x 作为基础 UI 组件库
- 集成 Ant Design X 2.x 作为 AI 界面解决方案
- 完整替换现有的自定义 AI 聊天界面，使用 Ant Design X 的 Welcome、Conversation、QuickCommands、LoadingProgress、Results 等组件
- 使用蚂蚁蓝 (#1677ff) 作为主色调
- 移除 Tailwind CSS，改用 Ant Design CSS-in-JS 方案
- 保持原有业务逻辑和 API 接口不变
- 一次性完成所有页面的迁移

**Non-Goals:**
- 不修改后端 API 接口
- 不改变现有功能需求（仅 UI 实现层变更）
- 不引入额外的状态管理库（继续使用 React Hooks）

## Decisions

### 技术栈选型

| 决策 | 方案 | 说明 |
|-----|------|
| 基础 UI 库 | Ant Design 6.x | 企业级组件库，生态完善 |
| AI 界面方案 | Ant Design X 2.x | 官方 AI 场景专用组件，RICH 设计范式 |
| 图标库 | @ant-design/icons | 与 Ant Design 生态集成 |
| 样式方案 | Ant Design CSS-in-JS | 与 Ant Design 原生支持，主题定制灵活 |
| 路由 | React Router 7 | 保持现有方案不变 |

### 组件映射方案

#### ProjectList.tsx 组件映射

| 当前实现 | Ant Design 组件 | 使用场景 |
|---------|----------------|---------|
| 自定义项目卡片 | `List` + `Card` | 项目列表展示 |
| 自定义搜索框 | `Input.Search` | 项目搜索 |
| 自定义对话框 | `Modal` | 新建项目 |
| 内联按钮 | `Button` | 所有按钮 |

#### AIChat.tsx 组件映射

| 当前实现 | Ant Design X 组件 | 使用场景 |
|---------|-------------------|
| 自定义欢迎界面 | `Welcome` | AI 助手欢迎 |
| 自定义快捷建议 | `Prompts` + `Suggestion` | 快捷命令/建议 |
| 自定义消息气泡 | `Bubble` + `Bubble.List` | 聊天对话 |
| 自定义输入框 | `Sender` | 消息发送 |
| 自定义加载动画 | `Think` | AI 思考中 |
| 自定义思考链展示 | `ThoughtChain` | 思考链展示 |
| 自定义结果操作 | `Actions` | 结果反馈操作 |
| 自定义代码高亮 | `CodeHighlighter` | 代码块高亮 |
| 自定义文件卡片 | `FileCard` | 文件展示 |
| 自定义会话列表 | `Conversations` | 聊天管理 |

### 主题配置

使用 Ant Design 的 ConfigProvider 进行主题定制：

```tsx
import { ConfigProvider } from 'antd';

<ConfigProvider
  theme={{
    token: {
      colorPrimary: '#1677ff',
      borderRadius: 6,
      fontSize: 14,
    },
  }}
>
  <App />
</ConfigProvider>
```

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|---------|
| 组件 API 差异导致功能缺失 | 仔细比对 Ant Design 和 Ant Design X 文档，必要时使用插槽和自定义功能 |
| 样式迁移工作量 | 利用 Ant Design 的主题系统，保持原有间距、圆角等设计规范 |
| 一次性迁移风险高 | 先在本地分支验证，确认无误后再合并 |
| AI 组件功能不如自定义灵活 | 充分利用 Ant Design X 的自定义插槽和样式覆盖能力 |

## Migration Plan

1. **依赖更新**：卸载旧依赖，安装新依赖
2. **基础设施**：配置 ConfigProvider，更新入口文件
3. **页面迁移**：先迁移 ProjectList，再迁移 AIChat
4. **验证测试**：功能验证，样式对比
5. **清理收尾**：移除旧代码和样式文件

## Open Questions

无，所有技术决策已确定。
