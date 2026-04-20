## Why

当前需要手动分别启动 OpenCode server 和 BFF 后端，操作繁琐且容易出错。另外，OpenCode server 默认使用随机端口，代码里硬编码的端口无法匹配，导致集成失败。需要一个一键启动方案，确保端口固定且启动顺序正确。

## What Changes

- 后端启动时自动启动 `opencode serve --port 4096`
- 增加健康检查机制，确保 OpenCode server 就绪后再启动 BFF
- 实现进程管理，任一进程退出时自动清理整个进程组
- 修改 `opencode.ts` 中的端口配置为 4096（与启动命令一致）

## Capabilities

### New Capabilities
- `auto-opencode-server-management`: BFF 自动启动和管理 OpenCode server 子进程

### Modified Capabilities
（无现有 capability 需要修改）

## Impact

- **后端代码**: `src/server/src/index.ts` (修改入口文件)
- **OpenCode 配置**: `src/server/src/services/opencode.ts` (调整端口)
- **启动流程**: 用户只需运行 `npm run dev` 即可启动完整系统
