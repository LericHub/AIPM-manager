## 1. 依赖更新

- [x] 1.1 卸载旧依赖：tdesign-react、@radix-ui/*、lucide-react、tailwindcss、@tailwindcss/vite
- [x] 1.2 安装新依赖：antd、@ant-design/x、@ant-design/icons
- [x] 1.3 更新 package.json，移除旧依赖引用

## 2. 基础设施配置

- [x] 2.1 更新 vite.config.ts，移除 React 插件，移除 Tailwind CSS 插件
- [x] 2.2 更新 main.tsx，引入 ConfigProvider 和 XProvider 并配置主题
- [x] 2.3 移除 src/styles/tailwind.css 和相关 Tailwind 导入
- [x] 2.4 更新 App.tsx，移除不必要的 Provider
- [x] 2.5 清理 src/styles 目录，移除 Tailwind 相关文件

## 3. ProjectList 页面迁移

- [x] 3.1 重写 ProjectList.tsx，使用 Ant Design 的 List + Card 组件
- [x] 3.2 使用 Ant Design 的 Input.Search 替代自定义搜索框
- [x] 3.3 使用 Ant Design 的 Modal 替代自定义对话框
- [x] 3.4 使用 Ant Design 的 Button 替代所有内联按钮
- [x] 3.5 使用 @ant-design/icons 替代 Lucide React 图标
- [x] 3.6 验证 ProjectList 页面功能完整性

## 4. AIChat 页面迁移（Ant Design X 集成）

- [x] 4.1 集成 Welcome 组件，替换自定义欢迎界面
- [x] 4.2 集成 Bubble + Bubble.List 组件，替换自定义消息气泡
- [x] 4.3 集成 Prompts + Suggestion 组件，替换自定义快捷建议
- [x] 4.4 集成 Sender 组件，替换自定义输入框
- [x] 4.5 集成 Think 组件，替换自定义加载动画
- [x] 4.6 集成 ThoughtChain 组件，展示思考链
- [x] 4.7 集成 Actions 组件，替换自定义结果展示
- [x] 4.8 集成 CodeHighlighter 组件，代码块高亮
- [x] 4.9 集成 FileCard 组件，文件卡片展示
- [x] 4.10 集成 Conversations 组件，替换自定义会话列表
- [x] 4.11 使用 @ant-design/icons 替代 Lucide React 图标
- [x] 4.12 验证 AIChat 页面功能完整性

## 5. 样式清理与优化

- [x] 5.1 移除所有 Tailwind CSS 类名
- [x] 5.2 统一使用 Ant Design 主题系统
- [x] 5.3 验证蚂蚁蓝 (#1677ff) 主题色正确应用
- [x] 5.4 检查并优化响应式布局

## 6. 测试与验证

- [x] 6.1 功能测试：项目列表页所有功能
- [x] 6.2 功能测试：AI 聊天页所有功能
- [x] 6.3 样式对比：确保视觉效果符合预期
- [x] 6.4 响应式测试：不同屏幕尺寸下的表现
- [x] 6.5 集成测试：端到端流程验证

## 7. 清理收尾

- [x] 7.1 移除 src/app/components/ui 目录（shadcn/ui 组件）
- [x] 7.2 清理未使用的导入和文件
- [x] 7.3 更新 README（如需要）
- [x] 7.4 最终验证与提交
