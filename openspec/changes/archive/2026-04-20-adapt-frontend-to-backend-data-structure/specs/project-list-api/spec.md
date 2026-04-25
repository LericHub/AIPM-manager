## ADDED Requirements

### Requirement: Project List API Integration
系统 SHALL 提供获取所有项目列表的 API 端点，并返回符合后端规范的数据结构。

#### Scenario: Get all projects
- **WHEN** 前端请求 `GET /api/projects`
- **THEN** 系统返回包含所有项目的 JSON 数组
- **AND** 每个项目包含 `id`, `name`, `description`, `localPath`, `penpotFileId`, `createdAt`, `updatedAt` 字段

### Requirement: Frontend Data Adaptation
前端 SHALL 适配后端数据模型，为 UI 所需但后端不提供的字段提供合理默认值。

#### Scenario: Display project without nodeCount
- **WHEN** 显示项目卡片且项目没有 `nodeCount` 字段
- **THEN** UI 优雅隐藏该信息或显示为 "-"

#### Scenario: Display project thumbnail
- **WHEN** 显示项目卡片且项目没有 `thumbnail` 字段
- **THEN** 系统根据项目名称或描述自动分配默认图标和颜色

#### Scenario: Display project owner
- **WHEN** 显示项目卡片且项目没有 `owner` 字段
- **THEN** UI 显示为 "当前用户" 或隐藏该信息

### Requirement: API Error Handling
系统 SHALL 妥善处理 API 错误并向用户提供友好的反馈。

#### Scenario: API request fails
- **WHEN** API 请求失败
- **THEN** 系统显示错误提示信息
- **AND** 系统保持应用可用状态

#### Scenario: Network timeout
- **WHEN** API 请求超时
- **THEN** 系统显示超时提示
- **AND** 系统提供重试选项

