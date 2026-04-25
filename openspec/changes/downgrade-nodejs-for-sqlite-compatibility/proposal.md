## Why

当前 Node.js v24.13.0 版本过新，better-sqlite3 没有为其提供预编译二进制文件，导致 SQLite 数据库无法正常工作。需要降级到 LTS 版本以恢复兼容性。

## What Changes

- 将项目 Node.js 版本从 v24.13.0 降级到 v20.x LTS
- 创建 .nvmrc 文件锁定 Node.js 版本
- 更新 README 文档说明 Node.js 版本要求
- 重新安装依赖以适配新的 Node.js 版本

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- 开发环境配置（Node.js 版本）
- 项目根目录（新增 .nvmrc）
- package.json 和依赖安装
- 文档（README）
