## ADDED Requirements

### Requirement: SQLite Persistent Data Storage
系统 SHALL 使用 SQLite 数据库进行数据持久化存储，服务重启后数据不丢失。

#### Scenario: Data survives server restart
- **WHEN** 后端服务重启
- **THEN** 之前创建的 projects、sessions、messages 仍然存在

#### Scenario: Database file created automatically
- **WHEN** 后端服务首次启动
- **THEN** 自动在 data/ 目录下创建 SQLite 数据库文件

### Requirement: Database Schema Compatibility
系统 SHALL 使用与内存数据库相同的数据库 schema，无需修改业务代码。

#### Scenario: Same CRUD operations work the same
- **WHEN** 调用数据库 CRUD 操作（创建、读取、更新、删除）
- **THEN** 行为与内存数据库实现完全一致

### Requirement: Seed Data on First Run
系统 SHALL 在首次运行时自动填充测试数据。

#### Scenario: Seed data created on first run
- **WHEN** 数据库为空
- **AND** 后端服务启动
- **THEN** 自动创建测试 project、session 等测试数据
