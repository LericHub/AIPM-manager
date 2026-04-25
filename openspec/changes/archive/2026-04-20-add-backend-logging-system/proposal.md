## Why

当前后端仅使用简单的 console.log/console.warn/console.error 进行日志记录，缺乏统一的日志格式、分级管理和链路追踪能力，导致问题排查困难。需要构建一个结构化的后端日志系统来提升可观测性和问题排查效率。

## What Changes

- 引入 Winston 日志库替代零散的 console 调用
- 实现统一的日志格式和分级（error/warn/info/debug）
- 添加请求 ID 生成和链路追踪中间件
- 支持彩色控制台日志（开发环境）和 JSON 格式（生产环境）
- 集成到现有 Express 应用和所有路由、服务中

## Capabilities

### New Capabilities
- `backend-logging`: 结构化后端日志系统，包含日志分级、链路追踪、多环境适配

### Modified Capabilities
（无）

## Impact

- 受影响代码：src/server/src/ 下所有文件（路由、服务、入口文件）
- 新增依赖：winston, winston-daily-rotate-file（可选）
- 无破坏性 API 变更
