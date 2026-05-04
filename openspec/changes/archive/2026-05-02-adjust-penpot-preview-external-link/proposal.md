## Why

当前 Penpot 测试环境不支持 iframe 嵌入（`X-Frame-Options: SAMEORIGIN`），右侧预览区虽然已显示 fallback 提示，但信息展示不够明确：用户无法看到真实的 Penpot URL，也没有清晰的“在浏览器中打开”引导。需要将右侧区域调整为：明确提示用户在浏览器新标签页中打开 Penpot 文件，并直接展示 Penpot URL 和操作按钮。

## What Changes

- 调整 `AIChat.tsx` 右侧 Penpot 预览区内容：
  - 保留标题「Penpot 预览区」不变
  - 显示当前环境不支持内嵌预览的提示文案
  - **展示完整的 Penpot URL**（可复制）
  - 提供醒目的「在新标签页打开」按钮（调用已有 `handleOpenPenpot`）
- 不涉及后端、Penpot API、数据库、SSE 事件等改动

## Capabilities

### New Capabilities
- `penpot-external-link-ui`: 前端 Penpot 预览区调整为“外部链接引导”模式，展示 URL + 打开按钮

### Modified Capabilities
- `penpot-embed-preview`（来自 `integrate-penpot-api` change）：需求变更，从“内嵌预览”改为“外部链接引导”，移除 iframe 相关逻辑

## Impact

- **前端修改**: `src/app/pages/AIChat.tsx`（右侧预览区内容调整）
- **前端不变**: `api/client.ts`（类型无需改动）、`ProjectList.tsx`、顶部 Header 按钮
- **后端不变**: 所有后端服务、API、数据库
- **无新增依赖**
