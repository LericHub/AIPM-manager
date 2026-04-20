## Context

### 当前状态
- BFF 后端入口文件: `src/server/src/index.ts`
- OpenCode SDK 配置: `src/server/src/services/opencode.ts` (硬编码端口 4096)
- OpenCode serve 默认使用随机端口 (--port 0)
- 用户需要手动启动两个服务：`opencode serve` 和 `npm run dev`

### 约束条件
- 使用 Node.js 标准库 `child_process.spawn`，不引入额外依赖
- 保持向后兼容：仍可手动启动 OpenCode serve
- 端口固定为 4096
- 任一进程退出时，整个系统应退出

## Goals / Non-Goals

**Goals:**
- 一键启动完整系统（BFF + OpenCode server）
- 确保 OpenCode server 就绪后再启动 BFF
- 固定 OpenCode server 端口为 4096
- 正确处理进程生命周期和清理

**Non-Goals:**
- 不修改 OpenCode SDK API 调用逻辑
- 不实现 OpenCode server 的重启机制
- 不引入进程管理库（如 pm2）

## Decisions

### 1. 启动策略
**决定：在 index.ts 中使用 child_process.spawn 启动 opencode serve**

**原因：**
- 简单直接，无需额外依赖
- 可以精确控制启动顺序和健康检查
- 便于信号处理和进程清理

**替代方案考虑：**
- 使用 concurrently/npm scripts - 拒绝，因为无法确保启动顺序
- 单独的启动脚本 - 拒绝，因为不够一体化

### 2. 健康检查机制
**决定：定期 fetch 健康检查端点，最多等待 30 秒**

**检查方式：**
```
每隔 200ms fetch http://localhost:4096
直到响应成功或超时
```

**原因：** 确保 OpenCode server 完全就绪后再启动 BFF

### 3. 端口配置
**决定：OpenCode serve 使用固定端口 4096，与代码配置一致**

**启动命令：**
```bash
opencode serve --port 4096
```

**原因：** 避免端口随机导致的连接失败

### 4. 进程管理
**决定：**
- 监听 SIGINT/SIGTERM 信号
- 收到信号时，先杀死 OpenCode 子进程，再退出
- OpenCode 子进程意外退出时，BFF 也退出

**原因：** 防止僵尸进程，确保干净退出

## Risks / Trade-offs

| 风险 | 影响 | 缓解措施 |
|-----|------|---------|
| 用户已在运行其他 opencode serve | 中 | 检查端口占用，友好提示 |
| 健康检查超时 | 低 | 超时后退出并提示用户 |
| 跨平台 spawn 兼容性 | 低 | 使用 Node.js 跨平台 API |

## Migration Plan

1. 修改 `src/server/src/index.ts` 添加子进程启动逻辑
2. 确保 `opencode.ts` 中的端口配置为 4096
3. 测试完整启动流程
4. 更新 README 文档

**回滚策略：** 保留旧的启动方式，仍可手动分开启动两个服务。

## Open Questions

无 - 所有技术决策已明确。
