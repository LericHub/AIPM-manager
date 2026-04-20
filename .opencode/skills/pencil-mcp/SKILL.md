---
name: pencil-mcp
description: >
  使用 pencil-mcp 工具操作 Pencil 设计编辑器，创建和编辑专业的 UI 设计、仪表板、网页、应用界面等。使用此 skill 可以通过 MCP 工具直接与 Pencil 编辑器交互，进行精确的布局控制和设计操作。
---

# Pencil MCP 设计指南

本指南介绍如何使用 pencil-mcp 工具操作 Pencil 设计编辑器，进行专业的 UI 设计和布局。

## 快速开始

### 1. 检查编辑器状态

首先检查是否有活动的 Pencil 编辑器：

```javascript
// 获取当前编辑器状态
pencil_get_editor_state({ include_schema: true })
```

### 2. 打开或创建文档

如果没有活动编辑器，可以打开新文档：

```javascript
// 打开新文档
pencil_open_document({ filePathOrTemplate: "new" })

// 或打开现有 .pen 文件
pencil_open_document({ filePathOrTemplate: "/path/to/design.pen" })
```

## 核心概念

### 容器与 AutoLayout

Pencil 使用 Flexbox 风格的 AutoLayout 系统：

| 布局属性 | 说明 |
|---------|------|
| `layout` | `"vertical"` 垂直、`"horizontal"` 水平、`"none"` 绝对定位 |
| `width` / `height` | 尺寸：`fill_container` 填充、`fit_content` 适应、或固定数值 |
| `gap` | 子元素间距 |
| `padding` | 内边距：数值、`[垂直, 水平]` 或 `[上, 右, 下, 左]` |
| `justifyContent` | 主轴对齐：`start`、`center`、`end`、`space_between` |
| `alignItems` | 交叉轴对齐：`start`、`center`、`end` |

### 节点类型

| 类型 | 用途 |
|------|------|
| `frame` | 容器、卡片、布局块 |
| `text` | 文本内容 |
| `rectangle` / `ellipse` | 形状 |
| `icon_font` | 图标（Lucide、Material等） |
| `ref` | 组件实例 |

## 核心操作

### batch_design - 批量设计操作

使用 `batch_design` 进行设计操作，每次最多 25 个操作。

**操作函数：**
- `I(binding, nodeData)` - 插入节点
- `U(path, updateData)` - 更新节点属性
- `R(path, nodeData)` - 替换节点
- `D(nodeId)` - 删除节点
- `M(nodeId, parent, index)` - 移动节点
- `C(path, parent, copyData)` - 复制节点
- `G(nodeId, type, prompt)` - 生成图片填充

**示例：**

```javascript
// 1. 开始编辑 - 设置 placeholder
U("rootFrame", { placeholder: true })

// 2. 创建容器
container = I("rootFrame", {
  type: "frame",
  layout: "vertical",
  width: 800,
  height: "fit_content",
  padding: 32,
  gap: 24,
  fill: "#F3F4F6"
})

// 3. 添加标题
title = I(container, {
  type: "text",
  content: "欢迎使用 Pencil MCP",
  fontSize: 32,
  fontWeight: "700",
  fill: "#1F2937"
})

// 4. 完成编辑 - 移除 placeholder
U("rootFrame", { placeholder: false })
```

### 其他常用工具

| 工具 | 用途 |
|------|------|
| `pencil_get_screenshot` | 获取节点截图 |
| `pencil_batch_get` | 批量读取节点 |
| `pencil_get_variables` | 获取设计变量 |
| `pencil_snapshot_layout` | 获取布局快照 |
| `pencil_get_guidelines` | 获取设计指南 |
| `pencil_find_empty_space_on_canvas` | 查找画布空白区域 |

## 布局模式示例

### 1. 基础垂直/水平布局

```javascript
// 垂直布局
verticalContainer = I(parent, {
  type: "frame",
  layout: "vertical",
  width: "fill_container",
  padding: 20,
  gap: 12,
  fill: "#FFFFFF",
  cornerRadius: 12
})

// 水平布局
horizontalContainer = I(parent, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  padding: 20,
  gap: 12,
  fill: "#FFFFFF",
  cornerRadius: 12
})
```

### 2. 尺寸行为

```javascript
// fill_container - 填充父容器
fillBox = I(container, {
  type: "rectangle",
  width: "fill_container",
  height: "fill_container",
  fill: "#3B82F6"
})

// fit_content - 适应内容
fitContainer = I(parent, {
  type: "frame",
  layout: "horizontal",
  width: "fit_content",
  height: "fit_content",
  gap: 8
})
```

### 3. 对齐方式

```javascript
// justifyContent - 主轴对齐
justifyCenter = I(container, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  height: 60,
  justifyContent: "center",
  alignItems: "center",
  gap: 8
})

// alignItems - 交叉轴对齐
alignCenter = I(container, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  height: 80,
  alignItems: "center",
  gap: 8
})

// space_between - 两端对齐
spaceBetween = I(container, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  height: 60,
  justifyContent: "space_between",
  alignItems: "center",
  padding: [0, 16]
})
```

### 4. 间距系统

```javascript
// Gap - 子元素间距
gapDemo = I(container, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  gap: 16  // 子元素之间间距 16px
})

// Padding - 内边距
paddingDemo = I(container, {
  type: "frame",
  layout: "vertical",
  width: "fill_container",
  padding: 24,  // 四边 24px
  // 或 padding: [16, 24],  // [垂直, 水平]
  // 或 padding: [10, 20, 30, 40]  // [上, 右, 下, 左]
  gap: 12
})
```

### 5. 图标使用

支持的图标字体：
- `lucide` - Lucide 图标
- `feather` - Feather 图标
- `Material Symbols Outlined` - Material 轮廓图标
- `Material Symbols Rounded` - Material 圆角图标
- `Material Symbols Sharp` - Material 尖角图标

```javascript
// Lucide 图标
icon = I(container, {
  type: "icon_font",
  iconFontFamily: "lucide",
  iconFontName: "layout-dashboard",
  width: 24,
  height: 24,
  fill: "#3B82F6"
})

// Material Symbols
materialIcon = I(container, {
  type: "icon_font",
  iconFontFamily: "Material Symbols Rounded",
  iconFontName: "dashboard",
  width: 24,
  height: 24,
  fill: "#3B82F6",
  weight: 400
})
```

## 实际应用场景

### 导航栏

```javascript
navbar = I(parent, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  height: 64,
  padding: [0, 24],
  justifyContent: "space_between",
  alignItems: "center",
  fill: "#1F2937"
})

// 左侧品牌区
brandArea = I(navbar, {
  type: "frame",
  layout: "horizontal",
  gap: 12,
  alignItems: "center"
})

// 右侧操作区
actionsArea = I(navbar, {
  type: "frame",
  layout: "horizontal",
  gap: 16,
  alignItems: "center"
})
```

### 卡片布局

```javascript
card = I(parent, {
  type: "frame",
  layout: "vertical",
  width: "fill_container",
  padding: 24,
  gap: 16,
  fill: "#FFFFFF",
  cornerRadius: 12
})

// 卡片头部
cardHeader = I(card, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  justifyContent: "space_between",
  alignItems: "center"
})

// 卡片内容
cardContent = I(card, {
  type: "frame",
  layout: "vertical",
  width: "fill_container",
  gap: 12
})
```

### 仪表板布局

```javascript
dashboard = I(parent, {
  type: "frame",
  layout: "vertical",
  width: 1200,
  height: "fit_content",
  padding: 32,
  gap: 24,
  fill: "#F3F4F6"
})

// 指标卡片行
metricsRow = I(dashboard, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  gap: 16
})

// 内容区域（左右两栏）
contentArea = I(dashboard, {
  type: "frame",
  layout: "horizontal",
  width: "fill_container",
  gap: 24
})

// 主栏
mainCol = I(contentArea, {
  type: "frame",
  layout: "vertical",
  width: "fill_container",
  gap: 16
})

// 侧边栏
sideCol = I(contentArea, {
  type: "frame",
  layout: "vertical",
  width: 320,
  gap: 16
})
```

## 最佳实践

### 1. 使用 Placeholder

```javascript
// 开始编辑前
U(targetFrame, { placeholder: true })

// ... 进行设计操作 ...

// 完成后移除
U(targetFrame, { placeholder: false })
```

### 2. 批量操作策略

- 每次 `batch_design` 最多 25 个操作
- 复杂设计分多次调用，按逻辑区域划分
- 大型屏幕先创建整体结构，再填充内容

### 3. 布局原则

- 优先使用 `fill_container` 和 `fit_content` 而非硬编码像素
- 保持一致的间距缩放（4/8/12/16/24/32）
- 避免过深的嵌套层级
- 使用设计变量而非硬编码颜色值

### 4. 验证设计

```javascript
// 完成设计后获取截图验证
pencil_get_screenshot({
  filePath: "/path/to/design.pen",
  nodeId: "targetNodeId"
})
```

## 完整工作流示例

```javascript
// 1. 获取编辑器状态
pencil_get_editor_state({ include_schema: true })

// 2. 查找画布空白区域
pencil_find_empty_space_on_canvas({
  filePath: currentFile,
  direction: "right",
  padding: 100,
  width: 1200,
  height: 800
})

// 3. 创建设计容器
pencil_batch_design({
  filePath: currentFile,
  operations: `
    // 设置 placeholder
    U("existingFrame", { placeholder: true })
    
    // 创建主容器
    mainContainer = I(document, {
      type: "frame",
      name: "我的设计",
      layout: "vertical",
      x: 1300,
      y: 0,
      width: 1200,
      height: "fit_content(800)",
      padding: 32,
      gap: 24,
      fill: "#F9FAFB",
      placeholder: true
    })
    
    // 添加内容...
    title = I(mainContainer, {
      type: "text",
      content: "设计标题",
      fontSize: 32,
      fontWeight: "700",
      fill: "#1F2937"
    })
    
    // 完成
    U(mainContainer, { placeholder: false })
  `
})

// 4. 验证结果
pencil_get_screenshot({
  filePath: currentFile,
  nodeId: "mainContainer"
})
```

## 常用图标名称参考

| 功能 | Lucide/Feather | Material Symbols |
|------|----------------|------------------|
| 首页 | `home` | `home` |
| 设置 | `settings` | `settings` |
| 用户 | `user` | `person` |
| 搜索 | `search` | `search` |
| 添加 | `plus` | `add` |
| 关闭 | `x` | `close` |
| 编辑 | `edit` / `pencil` | `edit` |
| 删除 | `trash` / `trash-2` | `delete` |
| 菜单 | `menu` | `menu` |
| 仪表板 | `layout-dashboard` | `dashboard` |

## 设计系统变量参考

| 变量类型 | 常用变量名 |
|---------|-----------|
| 颜色 | `$--background`, `$--foreground`, `$--muted-foreground`, `$--card`, `$--border`, `$--primary`, `$--secondary`, `$--destructive` |
| 字体 | `$--font-primary`, `$--font-secondary` |
| 圆角 | `$--radius-none`, `$--radius-m`, `$--radius-pill` |

---

使用此 skill，你可以通过 pencil-mcp 工具精确控制 Pencil 编辑器，创建专业的 UI 设计！
  