## ADDED Requirements

### Requirement: Log Level Control
系统 SHALL 支持多种日志级别（error、warn、info、debug），允许根据环境配置最低输出级别。

#### Scenario: Error level logs always output
- **WHEN** 记录 error 级别日志
- **THEN** 日志总是被输出，无论配置的最低级别是什么

#### Scenario: Info level logs filtered when level is error
- **WHEN** 配置最低日志级别为 error
- **AND** 记录 info 级别日志
- **THEN** 该 info 日志被过滤，不输出

### Requirement: Structured Log Format
系统 SHALL 支持结构化日志格式，生产环境使用 JSON 格式，开发环境使用可读彩色格式。

#### Scenario: Production environment uses JSON format
- **WHEN** 环境变量 NODE_ENV=production
- **AND** 记录一条日志
- **THEN** 日志以 JSON 格式输出，包含 timestamp、level、message 等字段

#### Scenario: Development environment uses colored format
- **WHEN** 环境变量 NODE_ENV=development 或未设置
- **AND** 记录一条日志
- **THEN** 日志以彩色可读格式输出到控制台

### Requirement: Request ID Tracing
系统 SHALL 为每个 HTTP 请求生成唯一的请求 ID，并将其附加到该请求上下文中的所有日志。

#### Scenario: Request ID generated for each request
- **WHEN** 客户端发起 HTTP 请求
- **THEN** 系统生成唯一 UUID v4 作为请求 ID
- **AND** 请求 ID 被注入到请求对象中

#### Scenario: Logs include request ID
- **WHEN** 在请求处理过程中记录日志
- **THEN** 日志条目包含该请求的请求 ID

### Requirement: Request Logging Middleware
系统 SHALL 通过 Express 中间件自动记录所有 HTTP 请求的开始和结束，包括方法、路径、状态码和响应时间。

#### Scenario: Request start is logged
- **WHEN** HTTP 请求到达服务器
- **THEN** 系统记录 info 级别日志，包含请求方法和路径

#### Scenario: Request completion is logged
- **WHEN** HTTP 请求处理完成并发送响应
- **THEN** 系统记录 info 级别日志，包含状态码和响应时间（毫秒）

#### Scenario: Request error is logged
- **WHEN** HTTP 请求处理过程中发生错误
- **THEN** 系统记录 error 级别日志，包含错误详情

### Requirement: Logger Singleton
系统 SHALL 提供一个全局可访问的 logger 单例，供所有模块使用。

#### Scenario: Logger is imported and used
- **WHEN** 模块导入 logger
- **THEN** 获取到同一个 logger 实例
- **AND** 可以调用 logger.error()、logger.warn()、logger.info()、logger.debug() 方法

### Requirement: Contextual Metadata
系统 SHALL 支持在日志中附加额外的上下文元数据（如项目 ID、会话 ID 等）。

#### Scenario: Log with metadata
- **WHEN** 调用 logger 方法时传入元数据对象
- **THEN** 元数据被包含在结构化日志输出中
