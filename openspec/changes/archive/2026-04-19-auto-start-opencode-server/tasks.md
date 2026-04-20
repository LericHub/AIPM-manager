## 1. 端口配置验证

- [x] 1.1 确认 `src/server/src/services/opencode.ts` 中的 baseUrl 端口为 4096

## 2. 实现 OpenCode server 自动启动

- [x] 2.1 在 `src/server/src/index.ts` 中导入 `child_process.spawn`
- [x] 2.2 实现函数启动 `opencode serve --port 4096` 子进程
- [x] 2.3 实现健康检查函数：定期 fetch `http://localhost:4096`
- [x] 2.4 实现启动流程：先启动 OpenCode → 健康检查 → 再启动 BFF

## 3. 实现进程生命周期管理

- [x] 3.1 监听 SIGINT/SIGTERM 信号
- [x] 3.2 实现清理函数：杀死 OpenCode 子进程后退出
- [x] 3.3 监听 OpenCode 子进程 exit 事件，意外退出时终止 BFF

## 4. 测试和验证

- [x] 4.1 测试完整启动流程：`cd src/server && npm run dev`
- [x] 4.2 验证两个服务都正常运行（OpenCode :4096, BFF :3001）
- [x] 4.3 测试 Ctrl+C 退出时两个进程都被正确清理
- [x] 4.4 更新 README 文档说明新的启动方式
