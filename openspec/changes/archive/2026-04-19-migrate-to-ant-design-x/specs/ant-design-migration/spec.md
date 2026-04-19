## ADDED Requirements

### Requirement: Ant Design 基础组件使用
系统 SHALL 使用 Ant Design 6.x 的基础组件（Button、Input、Modal、List、Card 等）替代原有的自定义组件和 TDesign 组件。

#### Scenario: 按钮使用 Ant Design Button
- **WHEN** 页面需要展示按钮
- **THEN** 系统使用 Ant Design 的 Button 组件

#### Scenario: 输入框使用 Ant Design Input
- **WHEN** 页面需要输入框
- **THEN** 系统使用 Ant Design 的 Input 组件

#### Scenario: 对话框使用 Ant Design Modal
- **WHEN** 页面需要对话框
- **THEN** 系统使用 Ant Design 的 Modal 组件

#### Scenario: 列表使用 Ant Design List + Card
- **WHEN** 页面需要展示列表数据
- **THEN** 系统使用 Ant Design 的 List 和 Card 组件组合

### Requirement: @ant-design/icons 图标库使用
系统 SHALL 使用 @ant-design/icons 图标库替代原有的 Lucide React 图标库。

#### Scenario: 图标使用 Ant Design Icons
- **WHEN** 页面需要展示图标
- **THEN** 系统使用 @ant-design/icons 中的对应图标

### Requirement: 蚂蚁蓝主题色
系统 SHALL 使用蚂蚁蓝 (#1677ff) 作为主色调，通过 Ant Design 的 ConfigProvider 配置。

#### Scenario: 主题色配置
- **WHEN** 应用启动时
- **THEN** 系统通过 ConfigProvider 配置主题色为 #1677ff

#### Scenario: 组件使用主题色
- **WHEN** Ant Design 组件渲染时
- **THEN** 组件使用 #1677ff 作为主色调

### Requirement: Tailwind CSS 移除
系统 SHALL 完全移除 Tailwind CSS，所有样式使用 Ant Design 的 CSS-in-JS 方案和内联样式。

#### Scenario: Tailwind 类名移除
- **WHEN** 页面组件渲染时
- **THEN** 不使用任何 Tailwind CSS 类名

#### Scenario: 样式使用 Ant Design 方案
- **WHEN** 组件需要自定义样式
- **THEN** 使用 Ant Design 的 CSS-in-JS 方案或内联样式

### Requirement: 旧 UI 库依赖移除
系统 SHALL 移除 TDesign React、Radix UI、shadcn/ui 等旧 UI 库的依赖。

#### Scenario: 依赖包卸载
- **WHEN** 项目依赖更新时
- **THEN** 卸载 tdesign-react、@radix-ui/*、lucide-react 等包

#### Scenario: 旧组件导入移除
- **WHEN** 代码文件编译时
- **THEN** 不包含任何旧 UI 库的导入语句

### Requirement: 功能保持不变
系统 SHALL 保持原有所有功能不变，仅更换 UI 组件实现。

#### Scenario: 项目列表功能
- **WHEN** 用户访问项目列表页
- **THEN** 所有原有功能（查看、搜索、新建项目）正常工作

#### Scenario: AI 聊天功能
- **WHEN** 用户使用 AI 聊天功能
- **THEN** 所有原有功能（发送消息、接收消息、会话管理）正常工作
