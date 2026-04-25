## 1. ProjectList.tsx 改造

- [ ] 1.1 导入 TDesign 组件 (Dialog, Input, Button)
- [ ] 1.2 替换 shadcn/ui Dialog 为 TDesign Dialog
- [ ] 1.3 替换 shadcn/ui Input 为 TDesign Input
- [ ] 1.4 替换 shadcn/ui Button 为 TDesign Button
- [ ] 1.5 删除节点数显示相关代码
- [ ] 1.6 测试 ProjectList 页面功能

## 2. AIChat.tsx 改造 - MVP 阶段

**重要：必须使用 TDesign Comment 组件展示消息气泡！**

- [ ] 2.1 导入 TDesign 组件 (Button, Textarea, Breadcrumb, Comment, Avatar, Space, Typography, Empty, Loading)
- [ ] 2.2 替换内联按钮样式为 TDesign Button
- [ ] 2.3 替换内联输入框为 TDesign Textarea
- [ ] 2.4 添加 TDesign Breadcrumb 组件用于顶部导航
- [ ] 2.5 **必须**使用 TDesign Comment 组件替换内联消息气泡（AI 消息和用户消息都用 Comment）
- [ ] 2.6 实现 Thinking 状态（AI 思考中）
- [ ] 2.7 集成 Markdown 显示功能
- [ ] 2.8 添加消息复制功能
- [ ] 2.9 测试 AIChat 页面 MVP 功能

## 3. AIChat.tsx 改造 - 增强阶段（第二阶段）

- [ ] 3.1 [第二阶段] 集成代码块展示（语法高亮）
- [ ] 3.2 [第二阶段] 实现图片预览功能
- [ ] 3.3 [第二阶段] 添加快捷建议问题
- [ ] 3.4 [第二阶段] 测试 AIChat 页面增强功能

## 4. AIChat.tsx 改造 - 高级阶段（第三阶段）

- [ ] 4.1 [第三阶段] 实现消息编辑模式
- [ ] 4.2 [第三阶段] 添加消息引用/回复功能
- [ ] 4.3 [第三阶段] 测试 AIChat 页面高级功能

## 5. 整体优化

- [ ] 5.1 移除未使用的 shadcn/ui 组件导入
- [ ] 5.2 确保 TDesign 样式正确引入
- [ ] 5.3 验证所有页面功能正常
- [ ] 5.4 运行 lint 和 typecheck
