## Context

### 当前状态
- 后端已安装 @opencode-ai/sdk v1.4.6
- 已有 opencode.ts 服务封装，实现了会话创建、消息发送、事件订阅
- 已有 session.ts 业务服务，集成了 SDK 调用
- 前端 AIChat.tsx 目前使用 mock 数据，未调用真实 API
- 前端 API client (client.ts) 已定义完整的接口和类型

### 约束条件
- OpenCode server 需运行在 http://localhost:4096
- BFF 运行在 http://localhost:3001
- 前端使用 React + Ant Design + Vite
- 后端使用 Express + TypeScript

## Goals / Non-Goals

**Goals:**
- 打通前端 → BFF → SDK 的完整消息链路
- 实现 SSE 事件流订阅和增量渲染
- 展示工具调用 (tool_call/tool_result) 过程
- 完善会话管理（新建、切换、停止）
- 添加友好的错误处理和加载状态

**Non-Goals:**
- 不修改 SDK 本身的实现
- 不重构现有后端服务层架构
- 不添加新的 API 端点（使用现有端点）
- 不实现持久化数据库（继续使用内存存储）

## Decisions

### 1. 前端状态管理策略
**决定**：使用 React useState + useEffect 进行状态管理，不引入额外状态管理库

**替代方案**：
- Redux/Zustand：过度设计，当前复杂度不需要
- Context API：有一定复杂度，但目前不需要跨组件共享

**理由**：状态主要集中在 AIChat 组件内，useState 足够简洁

---

### 2. SSE 事件处理策略
**决定**：在 AIChat 组件挂载时订阅 SSE，卸载时关闭连接

**事件映射**：
| SDK 事件 | 前端处理 |
|---------|---------|
| content_delta | 追加内容到当前 AI 消息 |
| tool_call | 显示工具调用卡片 |
| tool_result | 显示工具执行结果 |
| status | 更新 isGenerating 状态 |

**替代方案**：
- 在 Redux 中全局管理：当前不需要
- 多个组件共享订阅：只有 AIChat 需要

---

### 3. 消息数据结构
**决定**：保持现有的 ChatMessage 接口不变，后端存储完整消息

**替代方案**：
- 只存储增量：增加复杂度，不利于历史消息加载
- 前端不持久化：需要时重新从后端加载

---

### 4. 工具调用 UI 展示
**决定**：在气泡消息中内嵌工具调用卡片，折叠/展开状态

**替代方案**：
- 侧边栏展示：占用空间
- 完全隐藏：降低透明度

## Risks / Trade-offs

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| OpenCode server 未启动 | 功能不可用 | 添加友好的错误提示和检查 |
| SSE 连接断开 | 实时中断 | 实现自动重连机制 |
| 消息时序问题 | 状态不一致 | 使用请求 ID 和消息 ID 进行匹配 |
| 大量消息导致性能问题 | 渲染卡顿 | 实现虚拟滚动（后续优化） |

## Open Questions

1. ~~是否需要在 SDK 调用失败时自动重试？~~ → 第一版不实现，后续根据需求添加
2. ~~工具调用结果是否需要持久化？~~ → 暂时只在会话期间展示，不存入数据库
