# Proposal: Implement BFF + OpenCode Integration

## 概述

实现 BFF（Backend for Frontend）层架构，集成 OpenCode SDK，使前端能够与 OpenCode Agent 进行完整的会话交互。

## 问题

当前项目状态：
- 前端 UI 原型已完成（ProjectList、AIChat 页面）
- 所有交互使用 mock 数据
- 缺少真实的后端集成
- 无法真正连接 OpenCode Agent

## 目标

V1 范围聚焦核心工作循环：
- ✅ 连接 OpenCode
- ✅ 发送/接收消息
- ✅ 显示执行进度
- ✅ 停止运行
- ✅ 嵌入 Penpot（UI 已准备）

## 非目标

V1 范围外（推迟到后续版本）：
- 完整项目管理
- 项目列表页功能实现
- 历史会话
- 多项目资产
- AI 生成策略
- Penpot 生成逻辑

## 方案

### 架构选择

**采用 BFF 架构**，而非前端直连 OpenCode：
- 浏览器不直接与 OpenCode 通信
- BFF 层负责 OpenCode SDK 集成
- BFF 提供 REST API + SSE 事件流给前端

### 技术栈

| 层级 | 技术选择 |
|-----|---------|
| BFF | Node.js + Express + TypeScript |
| OpenCode 集成 | `@opencode-ai/sdk` (session2 API) |
| 事件传输 | Server-Sent Events (SSE) |
| 数据库 | SQLite (轻量级，适合 V1) |
| 项目结构 | 独立后端服务 |

### 核心产品模型

```
应用项目
  -> 本地文件夹
  -> OpenCode 项目上下文
  -> Penpot 项目/文件

V1 UI
  -> 一个已绑定项目
  -> 一个活跃设计会话
  -> 一个 Penpot 画布
```

## 成功标准

- 用户可以在 AIChat 页面发送真实消息
- OpenCode Agent 响应能够实时流式展示
- 用户可以停止正在运行的执行
- 消息历史正确保存和加载
- Penpot 嵌入正常工作
