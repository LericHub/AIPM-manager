## 1. 更新现有设计文档

- [x] 1.1 修正 `implement-bff-opencode-integration/design.md` 中的 SDK API（`client.session2` → `client.session`）
- [x] 1.2 在 `implement-bff-opencode-integration/design.md` 中添加 SDK 使用模式决策记录

## 2. 准备 SDK 环境

- [x] 2.1 修正 `src/server/package.json` 中的 SDK 版本号（改为 1.4.6 或最新版）
- [x] 2.2 在 `src/server` 目录运行 `npm install` 安装依赖（注：better-sqlite3 编译问题，后续处理，当前测试脚本不依赖 SQLite）

## 3. 创建测试脚本

- [x] 3.1 创建 `src/server/test-opencode-minimal.ts` 测试脚本
- [x] 3.2 实现临时目录创建逻辑
- [x] 3.3 实现 client 初始化、session 创建、消息发送功能

## 4. 验证测试（手动执行）

- [x] 4.1 确保 OpenCode server 正在运行（通过 `opencode` CLI）
- [x] 4.2 运行测试脚本 `npx tsx src/server/test-opencode-minimal.ts`
- [x] 4.3 验证所有测试通过
