## 1. 后端 - 添加缺失的 API 端点

- [x] 1.1 在 `src/server/src/db/index.ts` 中添加 `getAllProjects()` 数据库查询函数
- [x] 1.2 在 `src/server/src/services/project.ts` 中添加 `getAllProjects()` 服务函数
- [x] 1.3 在 `src/server/src/routes/projects.ts` 中添加 `GET /api/projects` 端点
- [x] 1.4 测试新端点是否正常工作（使用 curl 或浏览器）

## 2. 前端 - 扩展 API 客户端

- [x] 2.1 在 `src/app/api/client.ts` 中添加 `api.projects.list()` 方法
- [x] 2.2 确保类型定义正确（使用后端 Project 接口）

## 3. 前端 - 改造 ProjectList 页面

- [x] 3.1 移除 `ProjectList.tsx` 中对 `mockData.ts` 的导入
- [x] 3.2 添加 `useState` 管理项目列表状态和加载状态
- [x] 3.3 添加 `useEffect` 在组件加载时调用 `api.projects.list()`
- [x] 3.4 实现数据适配层：为缺失字段（nodeCount、thumbnail、owner）提供默认值
- [x] 3.5 添加加载指示器和错误处理
- [x] 3.6 测试 ProjectList 页面功能是否正常

## 4. 前端 - 改造 AIChat 页面

- [x] 4.1 移除 `AIChat.tsx` 中对 `mockData.ts` 的导入
- [x] 4.2 添加 `useState` 管理项目、会话、消息状态
- [x] 4.3 添加 `useEffect` 调用 `api.projects.get(projectId)` 和 `api.projects.getSessions(projectId)`
- [x] 4.4 适配会话和消息数据模型
- [x] 4.5 添加加载指示器和错误处理
- [x] 4.6 测试 AIChat 页面功能是否正常

## 5. 清理和验证

- [x] 5.1 验证所有页面功能正常工作
- [x] 5.2 运行 lint 和 typecheck（如果有的话）
- [x] 5.3 （可选）删除或归档 `mockData.ts` 文件

