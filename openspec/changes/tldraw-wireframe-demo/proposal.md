## Why

当前项目已有 AI 聊天界面和 Penpot 集成，但缺少快速原型设计的交互方式。我们需要一个轻量的线框图工具，让用户可以通过自然语言描述需求，AI 生成线框图，用户微调后 AI 可以识别理解设计意图。

## What Changes

- 在现有 Chat 页面右侧集成 tldraw 画布组件
- 新增「AI 生成」按钮：根据用户需求生成 tldraw 线框图
- 新增「AI 读取」按钮：AI 分析当前画布内容，返回结构化描述
- 复用现有的 OpenCode session 来调用 LLM，无需后端改动
- 线框图数据保存在前端状态中（MVP 阶段）

## Capabilities

### New Capabilities
- `ai-wireframe-generation`: AI 根据自然语言需求生成 tldraw 格式线框图
- `ai-wireframe-analysis`: AI 分析 tldraw 线框图，返回结构化布局描述

### Modified Capabilities
（无现有能力修改）

## Impact

- 新增依赖：`@tldraw/tldraw`
- 修改文件：`src/app/pages/AIChat.tsx`
- 新增文件：`src/app/components/WireframeEditor.tsx`, `src/app/utils/wireframePrompts.ts`
- 复用现有 API，后端无需改动
