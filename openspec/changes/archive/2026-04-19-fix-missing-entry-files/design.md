## Context

这是一个 Figma Make 项目，使用 Vite + React + TypeScript 技术栈。当前项目结构完整，包含所有组件、路由和样式文件，但缺少启动应用所需的入口文件。

**当前状态：**
- `src/app/App.tsx` 存在并导出 App 组件
- `src/app/routes.tsx` 存在并配置了路由
- 样式文件位于 `src/styles/` 目录
- 缺少 `index.html` 和 `src/main.tsx`

## Goals / Non-Goals

**Goals:**
- 创建最小可行的入口文件使应用能够启动
- 遵循 Vite + React 项目的标准结构
- 正确引入现有样式和路由配置

**Non-Goals:**
- 不修改现有组件和路由逻辑
- 不添加新功能
- 不重构现有代码结构

## Decisions

### 1. index.html 结构
- 放置在项目根目录
- 使用标准的 Vite 模板结构
- 包含 `<div id="root">` 作为 React 挂载点
- 引入 `src/main.tsx` 作为入口脚本

**替代方案：** 使用其他目录结构 → 选择根目录以符合 Vite 默认配置

### 2. main.tsx 结构
- 使用 React 18 的 `createRoot` API
- 引入并渲染 `<App />` 组件
- 引入全局样式文件 `src/styles/index.css`
- 使用 TypeScript

**替代方案：** 使用 React 17 的旧 API → 选择 React 18 以匹配 peerDependencies 中的版本

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|----------|
| 样式引入路径不正确 | 验证 `src/styles/index.css` 存在并正确导出 |
| 路由配置问题 | 确认 `src/app/routes.tsx` 正确导出 router |
| 依赖版本不匹配 | 使用 package.json 中已声明的版本 |
