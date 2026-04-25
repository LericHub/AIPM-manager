## Context

当前项目前端使用了多个 UI 组件库：
- shadcn/ui (基于 Radix UI)
- MUI Material
- TDesign

这种混合使用造成了代码风格不一致，增加了维护成本。需要统一使用 TDesign 组件库。

## Goals / Non-Goals

**Goals:**
- 将 ProjectList.tsx 和 AIChat.tsx 中的 UI 组件统一替换为 TDesign 组件
- 保持原有页面布局和交互逻辑完全不变
- 删除节点数显示（根据用户要求）
- 提升代码一致性和可维护性

**阶段规划：**

### 🟢 MVP 阶段（第一阶段 - 当前推进）
- Thinking 状态（AI 思考中）
- Markdown 显示
- 消息复制功能

### 🟡 增强阶段（第二阶段）
- 代码块展示（语法高亮）
- 图片预览功能
- 快捷建议问题

### 🔴 高级阶段（第三阶段）
- 消息编辑模式
- 消息引用/回复功能

**Non-Goals:**
- 不改变页面功能和用户体验
- 不重构业务逻辑
- 不修改后端 API

## Decisions

### 组件映射方案

| 原组件 (shadcn/ui) | TDesign 对应组件 | 使用场景 |
|-------------------|-----------------|---------|
| `Dialog` | `Dialog` | 新建项目对话框 |
| `DialogContent` | `Dialog` (content 属性) | 对话框内容 |
| `DialogHeader` | `Dialog` (header 属性) | 对话框头部 |
| `DialogTitle` | `Dialog` (header 属性) | 对话框标题 |
| `DialogDescription` | `Dialog` (body 属性) | 对话框描述 |
| `DialogFooter` | `Dialog` (footer 属性) | 对话框底部 |
| `DialogTrigger` | `Dialog` (trigger 属性) | 对话框触发器 |
| `Input` | `Input` | 搜索框、输入框 |
| `Button` | `Button` | 所有按钮 |

### AIChat.tsx 组件映射

#### MVP 阶段组件（第一阶段）
| 当前实现 | TDesign 组件 | 使用场景 | 阶段 |
|---------|-------------|---------|------|
| 内联按钮 | `Button` | 所有按钮 | MVP |
| 内联输入框 | `Textarea` | 消息输入框 | MVP |
| 面包屑导航 | `Breadcrumb` | 顶部导航 | MVP |
| 用户头像 | `Avatar` | 用户/AI 头像 | MVP |
| **消息气泡** | **`Comment`** | **聊天消息展示（必须使用 TDesign Comment 组件）** | MVP |
| 页面加载 | `Loading` | 页面加载状态 | MVP |
| 间距布局 | `Space` | 组件间距控制 | MVP |
| 文本展示 | `Typography.Text` | 各种文本显示 | MVP |
| 空状态 | `Empty` | 无消息时的空状态 | MVP |

#### 增强阶段组件（第二阶段）
| 功能 | TDesign 组件 | 使用场景 | 阶段 |
|------|-------------|---------|------|
| 代码块展示 | `Card` + 第三方高亮库 | 代码块容器 | 第二阶段 |
| 图片预览 | `Image` + `Dialog` | 图片展示与放大 | 第二阶段 |
| 快捷建议 | `Tag` | 快捷建议问题标签 | 第二阶段 |
| 消息操作 | `Dropdown` | 消息操作菜单 | 第二阶段 |
| 全局提示 | `Message` | 成功/错误提示 | 第二阶段 |

#### 高级阶段组件（第三阶段）
| 功能 | TDesign 组件 | 使用场景 | 阶段 |
|------|-------------|---------|------|
| 消息编辑 | `Input` | 编辑输入框 | 第三阶段 |
| 消息引用 | `Card` | 引用消息容器 | 第三阶段 |

### 设计系统规范

遵循 TDesign 设计规范：
- 主色调：#0052D9
- 字号体系：12/14/16/20/28px
- 圆角：4px (小) / 6px (中) / 8px (大)

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|---------|
| 组件 API 差异导致功能缺失 | 仔细比对组件文档，必要时使用 TDesign 的插槽和自定义功能 |
| 样式不一致 | 使用 TDesign 的主题变量，保持与原有视觉风格一致 |
| 测试不充分 | 重点测试交互逻辑，确保功能正常 |
