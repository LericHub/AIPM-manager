## Why

当前 AIChat 页面左侧显示完整的 Session 历史列表和切换能力，但根据业务需求，用户不需要管理多个 Session。我们希望简化体验，让用户只关注当前对话。同时，用户需要一个显式的「压缩上下文」按钮来管理 Token 用量。

## What Changes

- **移除**左侧 Session 历史列表 UI（含「当前会话」标题、「新建会话」按钮、Session 切换列表）
- **改造**Chat 页面初始化逻辑：自动进入「最新 Session」（无则自动创建）
- **新增**「压缩上下文」按钮，提供压缩当前会话上下文的能力
- **不实现** `/clear` 指令（有风险）
- **保留**历史 Session 数据在 DB（不删除，仅隐藏 UI）

## Capabilities

### New Capabilities
- `session-context-compaction`: 通过按钮触发 SDK 的会话上下文压缩能力

### Modified Capabilities
- `project-session-auto-creation`: 现在页面初始化时会自动选择/创建最新 Session（修改现有行为）

## Impact

- 前端 AIChat 页面 (`src/app/pages/AIChat.tsx`)
- 前端 API Client (`src/app/api/client.ts`)
- 后端 Sessions 路由 (`src/server/src/routes/sessions.ts`)
- 后端 Session Service (`src/server/src/services/session.ts`)
- 后端 OpenCode Service (`src/server/src/services/opencode.ts`)
