## Context

当前项目架构：
- 前端：React + Ant Design + Ant Design X
- 聊天界面：左右分栏，左侧对话，右侧 Penpot 预览
- 已有：OpenCode SDK 集成，可与 LLM 交互
- 现有功能：AI 聊天、模型切换、会话管理

约束条件：
- MVP 阶段不改动后端
- 尽可能复用现有代码
- 保持与现有 UI 风格一致

## Goals / Non-Goals

**Goals:**
- 快速集成 tldraw 到现有 Chat 页面
- 实现 AI 生成线框图功能
- 实现 AI 读取分析线框图功能
- 提供简洁直观的用户交互

**Non-Goals:**
- 后端 API 改动（复用现有 OpenCode）
- 线框图数据持久化（MVP 阶段仅前端状态）
- 生成完整 HTML 代码（先验证识别）
- 复杂组件识别（仅支持基础形状）

## Decisions

### 1. tldraw 包选择：使用 `@tldraw/tldraw` 而非 `@tldraw/sdk`
**决策**：使用完整的 `@tldraw/tldraw` 组件
**原因**：
- 开箱即用，包含完整 UI（工具栏、菜单等）
- 快速集成，减少开发时间
- 文档完善，社区活跃
**替代方案**：`@tldraw/sdk` - 需要自行构建 UI，适合深度定制

### 2. 线框图生成策略：直接生成简化版 tldraw JSON
**决策**：让 LLM 直接生成简化的 tldraw JSON
**原因**：
- 减少中间环节，更快验证
- tldraw JSON 结构相对简单（MVP 只支持基础形状）
- 避免额外的 DSL 编译层
**替代方案**：DSL 中间层 - 更灵活但增加复杂度

### 3. 右侧区域布局：条件渲染 Penpot 或 Wireframe
**决策**：在现有 `AIChat.tsx` 中修改右侧区域，支持切换显示 Penpot 或 Wireframe
**原因**：
- 保持代码结构一致
- 不破坏现有 Penpot 功能
- 用户可以根据需要选择
**替代方案**：新增独立页面 - 用户需要切换页面，体验不连贯

### 4. LLM 调用方式：复用现有 OpenCode session
**决策**：复用现有的 `api.sessions.sendMessage` 和 SSE 订阅机制
**原因**：
- 无需改动后端
- 复用现有会话管理逻辑
- 保持与现有聊天体验一致

## Risks / Trade-offs

| Risk | Impact | Mitigation |
|------|--------|------------|
| LLM 生成的 tldraw JSON 格式可能不正确 | 高 | 提供清晰的 prompt 模板和示例输出 |
| `@tldraw/tldraw` 包体积较大 (~1-2MB) | 中 | MVP 可接受，后续可考虑按需加载 |
| 仅前端状态，刷新页面数据丢失 | 低 | MVP 阶段可以接受，后续增加持久化 |
| tldraw 版本兼容性问题 | 低 | 锁定具体版本号 |
