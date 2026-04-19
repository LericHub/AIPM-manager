## Why

项目无法正常启动，因为缺少两个关键入口文件：根目录的 `index.html` 和 `src/main.tsx`。这导致 Vite 开发服务器虽然能启动，但访问时显示空白页面。

## What Changes

- 创建 `index.html` 在根目录，作为 Vite 的 HTML 入口
- 创建 `src/main.tsx` 作为 React 应用的入口文件，挂载 App 组件
- 确保正确引入样式文件和路由配置

## Capabilities

### New Capabilities
- `app-bootstrap`: 应用启动和引导功能

### Modified Capabilities

## Impact

- 受影响的文件：新增 `index.html` 和 `src/main.tsx`
- 依赖：需要确保 `src/app/App.tsx` 和 `src/app/routes.tsx` 正确导出
- 系统：Vite 开发服务器将能够正常加载应用
