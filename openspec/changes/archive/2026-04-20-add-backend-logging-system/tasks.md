## 1. 依赖安装

- [x] 1.1 安装 Winston （winston, uuid）
- [x] 1.2 安装类型定义 (@types/uuid（如需要）

## 2. 核心日志模块

- [x] 2.1 创建 logger 目录结构
- [x] 2.2 实现 Winston 配置（config.ts）
- [x] 2.3 实现日志单例导出（index.ts）
- [x] 2.4 实现 Express 中间件（middleware.ts）

## 3. 集成到应用

- [x] 3.1 在 app.ts 中安装日志中间件
- [x] 3.2 更新 index.ts 使用新的 logger

## 4. 替换现有日志

- [x] 4.1 更新 projects.ts 路由替换 console 为 logger
- [x] 4.2 sessions.ts 路由替换 console 为 logger
- [x] 4.3 project.ts 服务替换 console 为 logger
- [x] 4.4 session.ts 服务替换 console 为 logger
- [x] 4.5 opencode.ts 服务替换 console 为 logger

## 5. 验证与测试

- [x] 5.1 启动服务正常启动，日志输出正常
- [x] 5.2 测试请求链路追踪正常工作
- [x] 5.3 测试日志分级功能正常
