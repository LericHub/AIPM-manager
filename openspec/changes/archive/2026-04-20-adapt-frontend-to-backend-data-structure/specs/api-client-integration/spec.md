## ADDED Requirements

### Requirement: API Client Extension
API 客户端 SHALL 扩展以支持获取所有项目列表的功能。

#### Scenario: List all projects via API client
- **WHEN** 调用 `api.projects.list()`
- **THEN** 返回所有项目的数组
- **AND** 数据格式符合后端 Project 接口定义

### Requirement: API Client Integration
前端组件 SHALL 使用 API 客户端获取数据，而非依赖模拟数据。

#### Scenario: ProjectList uses real API
- **WHEN** ProjectList 组件加载
- **THEN** 组件调用 `api.projects.list()` 获取项目数据
- **AND** 组件显示加载状态直至数据返回
- **AND** 组件不再导入或使用 `mockData.ts`

#### Scenario: AIChat uses real API
- **WHEN** AIChat 组件加载
- **THEN** 组件调用 `api.projects.get(projectId)` 获取项目详情
- **AND** 组件调用 `api.projects.getSessions(projectId)` 获取会话列表
- **AND** 组件不再导入或使用 `mockData.ts`

### Requirement: Loading States
前端 SHALL 在 API 请求期间显示适当的加载状态。

#### Scenario: Show loading indicator
- **WHEN** API 请求正在进行中
- **THEN** UI 显示加载指示器或骨架屏

#### Scenario: Hide loading indicator on completion
- **WHEN** API 请求完成（成功或失败）
- **THEN** 加载指示器隐藏

### Requirement: Mock Data Cleanup
项目 SHALL 移除对模拟数据的直接依赖。

#### Scenario: Remove mockData imports
- **WHEN** 检查前端代码
- **THEN** 没有组件直接从 `mockData.ts` 导入数据
- **AND** `mockData.ts` 可以被安全删除或保留为参考

