## Why

需要验证 OpenCode SDK 能否成功接入项目，同时记录 SDK 使用模式的决策（验证阶段用模式 2，生产环境用模式 1），并创建最小测试脚本。

## What Changes

- 记录 OpenCode SDK API 使用决策（用 `client.session` 而非 `client.session2`）
- 记录 SDK 使用模式决策（验证阶段用 `createOpencodeClient`，生产用 `createOpencode`）
- 修正 `implement-bff-opencode-integration` change 中的 design.md 文档
- 创建最小测试脚本验证 SDK 接入

## Capabilities

### New Capabilities

- `opencode-sdk-verification`: OpenCode SDK 接入验证和测试

### Modified Capabilities

- （无）

## Impact

- 影响文件：`openspec/changes/implement-bff-opencode-integration/design.md`
- 新增文件：`src/server/test-opencode-minimal.ts`
- 依赖：`@opencode-ai/sdk`（需要修正版本号）
