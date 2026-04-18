# AI 设计工作台探索

## 摘要

本文档记录了一个前端应用的当前探索，该应用使用 OpenCode 作为 Agent 后端，并嵌入 Penpot 作为设计画布。

产品方向是一个 AI 驱动的设计工作台，设计师在页面左侧与 Agent 对话，同时观察 Agent 在右侧操作 Penpot 画布。

## 产品方向

- 构建一个前端页面，代理 OpenCode 并将其用作应用的 Agent 后端
- 应用旨在帮助设计师通过 AI 对话生成和修改设计稿
- 页面布局：
  - 左侧：AI 对话 / 设计控制台
  - 右侧：iframe 中嵌入的本地 Penpot 实例
- 长期方向包括项目和资产管理
- 当前焦点收敛到 V1，不包含完整的项目管理

## 当前 V1 范围

V1 范围刻意收窄，仅聚焦核心工作循环：

- 连接 OpenCode
- 向 OpenCode 会话发送聊天消息
- 显示会话消息和执行进度
- 停止进行中的会话
- 在应用页面中嵌入 Penpot

V1 假设项目已存在于数据库中，并且已绑定到所需资源。

## V1 范围外

- 完整项目管理 UI
- 项目列表页实现
- 历史会话继续 UI
- 多项目资产管理工作流
- AI 图片生成工作流设计
- Penpot 生成逻辑本身
- Agent 提示词或生成策略设计

实际的设计生成工作流将由 OpenCode Agent 和 Penpot MCP 集成处理，而非本应用层。

## 核心产品模型

当前将应用理解为单页 AI 设计会话体验。

概念上：

```text
应用项目
  -> 本地文件夹 / 目录
  -> OpenCode 项目上下文
  -> Penpot 项目 / 文件

V1 UI
  -> 一个已绑定的项目
  -> 一个活跃的设计会话
  -> 一个 Penpot 画布上下文
```

V1 中用户的主要体验：

```text
打开设计会话页
  -> 看到左侧聊天区
  -> 看到右侧 Penpot 画布
  -> 发送一条消息
  -> 观察 OpenCode 工作
  -> 如需要则停止
  -> 继续迭代
```

## V1 开发模块划分

### Agent 端（BFF + OpenCode 集成）

| 模块 | 功能点 | 依赖 |
|-----|--------|-----|
| **OpenCode 客户端** | 初始化 OpenCode SDK 客户端 | `@opencode-ai/sdk` |
| **会话管理** | 创建会话<br>获取会话<br>更新会话 | `client.session2.create()`<br>`client.session2.get()`<br>`client.session2.update()` |
| **消息管理** | 发送消息<br>获取历史消息<br>删除消息 | `client.session2.prompt()`<br>`client.session2.messages()`<br>`client.session2.deleteMessage()` |
| **执行控制** | 停止会话执行 | `client.session2.abort()` |
| **事件订阅** | 订阅 OpenCode 事件<br>转发事件到前端 | `client.event.subscribe()` |
| **项目绑定** | 读取项目绑定关系（DB） | 数据库 |

### 前端

| 模块 | 功能点 | 依赖 |
|-----|--------|-----|
| **会话页布局** | 左右分栏布局<br>左侧：聊天控制台<br>右侧：Penpot 画布 | React/Vue + CSS |
| **聊天控制台** | 消息列表展示<br>消息输入框<br>发送按钮<br>停止按钮 | - |
| **消息渲染** | 用户消息渲染<br>Assistant 消息渲染<br>工具调用展示<br>执行进度展示 | - |
| **Penpot 嵌入** | iframe 嵌入 Penpot<br>加载状态处理 | - |
| **状态管理** | 会话状态管理<br>消息状态管理<br>加载/运行/停止状态 | Redux/Zustand 等 |
| **API 对接** | 与 BFF API 对接<br>接收流式事件 | fetch/axios + SSE |

## 已做决策

### 产品决策

- V1 的正确定位是 AI 设计工作台，而非通用项目管理应用
- V1 中的主要用户对象是已绑定的设计会话，而非完整项目工作流
- V1 应聚焦数据库中已初始化的单个项目
- 最重要的用户流是：发送消息 -> 流式进度 -> 可选停止 -> 继续
- 左侧面板应被视为设计控制台，而非仅简单的聊天框

### 架构决策

- OpenCode 应被视为底层 Agent 运行时
- 应用应有自己的后端/BFF，而非让浏览器直接与 OpenCode 通信
- Penpot 应嵌入到应用 UI 中
- 项目初始化是独立的供应问题，不应阻塞 V1 会话页
- 应用层无需实现设计生成逻辑，只需编排 OpenCode 和 Penpot

### 范围决策

- 项目创建流从 V1 UI 中推迟
- 会话历史 / 重访流从 V1 中推迟
- AI 生成策略不在当前探索范围内
- 下一步设计工作应聚焦页面状态和集成边界

## 研究发现

### OpenCode

本地 SDK 检查表明，OpenCode 已暴露 V1 所需的核心能力：

- `session.create`
- `session.messages`
- `session.prompt`
- `session.promptAsync`
- `session.abort`
- 事件订阅 / 流式事件模型

SDK 中发现的相关事件和数据模型概念包括：

- session
- message
- part
- message deltas
- 权限请求
- 问题请求
- 会话更新
- 会话错误

这表明 V1 可依赖 OpenCode 来：

- 创建对话会话
- 发送消息
- 流式传输进度和消息更新
- 中止活跃工作

### Penpot

Penpot 公开资料表明，Penpot 提供：

- Open API
- 访问令牌
- Webhooks
- MCP server
- 插件系统 / 插件 API

Penpot 的公开 MCP 定位表明，AI Agent 可通过其集成栈读取设计文件、修改元素和创建结构。

仍未验证的内容：

- 创建 Penpot 项目的确切 API 端点
- 创建 Penpot 文件的确切 API 端点
- 服务端供应所需的身份验证方法
- 自托管部署的 iframe 嵌入要求

## V1 保留的用户场景

### 场景 A：打开设计会话页

前置条件：

- 项目已存在于数据库中
- 项目已关联：
  - 本地文件夹
  - OpenCode 项目上下文
  - Penpot 项目/文件

用户进入页面并看到：

- 左侧：会话 / 聊天控制台
- 右侧：Penpot 画布

### 场景 B：发送消息

用户发送提示词，系统应：

- 创建或复用 OpenCode 会话
- 向 OpenCode 发送消息
- 流式返回更新
- 在左侧面板显示进度
- 让 Penpot 在右侧反映 Agent 活动

### 场景 C：停止当前运行

当 OpenCode 工作时，用户可以停止当前运行。

预期行为：

- 中止当前会话执行
- 保持会话活跃
- 保留当前可见结果/状态
- 允许用户继续发送另一条提示词

## V1 场景-技术映射表

| 场景 | OpenCode 能力 | Penpot 能力 |
|------|---------------|-------------|
| **A: 打开会话页** | 从 DB 读取项目绑定（无 OpenCode API） | iframe 嵌入 Penpot 文件 URL |
| **B: 发送消息** | `session2.create`, `session2.prompt`, `event.subscribe` | Penpot MCP Server + Plugin API（由 OpenCode Agent 调用） |
| **C: 停止运行** | `session2.abort` | 无直接干预（通过 OpenCode 停止） |

## OpenCode SDK 集成指南

### SDK 入口点

| 类 | 命名空间 | 状态 |
|----|---------|------|
| `Session` | `client.experimental.session` | 实验性 |
| `Session2` | `client.session2` | 稳定 |

### 关键 OpenCode SDK 方法

| 用途 | SDK 方法 |
|-----|---------|
| 初始化客户端 | `createOpencodeClient()` |
| 创建会话 | `client.session2.create()` |
| 发送消息 | `client.session2.prompt()` |
| 获取消息 | `client.session2.messages()` |
| 停止执行 | `client.session2.abort()` |
| 订阅事件 | `client.event.subscribe()` |

## 官方文档

| 项目 | 文档地址 |
|-----|---------|
| OpenCode | https://opencode.ai/docs |
| Penpot 帮助 | https://help.penpot.app/ |
| Penpot MCP Server | https://penpot.app/penpot-mcp-server |
| Penpot API 与集成 | https://penpot.app/integrations-api |

## 推迟的用户场景

- 完整项目列表和管理页
- 会话历史和重开流
- 多会话编排
- 更丰富的资产管理功能

## 开放问题

### 项目供应

- 后端应如何为新项目创建本地文件夹？
- OpenCode 需要显式项目创建，还是目录上下文已足够？
- 应在数据库中存储哪些确切数据作为应用项目、本地目录、OpenCode 上下文和 Penpot 资源之间的持久绑定？

### OpenCode 集成

- 后端应使用 `session.prompt` 还是 `session.promptAsync` 作为主要发送路径？
- 将 OpenCode 流式事件转发到前端的最简洁方式是什么？
- V1 UI 中应显示哪些 OpenCode 事件类型，哪些应保持内部？

### Penpot 集成

- 如何以编程方式创建 Penpot 项目/文件资源？
- 应用应如何向 Penpot 进行身份验证以执行供应任务？
- 自托管 Penpot 实例是否可以安全可靠地嵌入 iframe？
- 应存储什么 URL 结构以在嵌入视图中打开绑定的 Penpot 文件？

## TODO

- 研究如何以编程方式创建和绑定三个核心项目资源：
  - 本地文件夹
  - OpenCode 项目上下文
  - Penpot 项目/文件
- 验证确切的 OpenCode 集成流程：
  - 创建会话
  - 发送消息
  - 接收流式更新
  - 停止会话
- 验证自托管部署的 Penpot 嵌入要求：
  - iframe 兼容性
  - 身份验证/会话处理
  - 任何 CSP 或 cookie 约束
- 定义 V1 页面级信息架构
- 定义 V1 会话页状态机
- 定义前端和 BFF 之间的后端 API 契约

## 推荐的下一步探索

选择以下之一：

1. 定义 V1 单页信息架构和 UI 状态机
2. 定义 OpenCode 会话消息传递和停止行为的后端集成契约
3. 继续 Penpot 供应和嵌入的技术研究
