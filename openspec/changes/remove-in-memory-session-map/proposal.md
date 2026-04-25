## Why

当前 openCodeService 使用内存 Map `sessionToProjectPath` 来存储 ocSessionId 到 projectPath 的映射，重启后端后内存状态丢失，导致发送消息时报错 "No project path found"。实际上数据库中已有完整信息（sessions.opencode_session_id 和 projects.workspace_path），无需双重存储。

## What Changes

- 移除 openCodeService 中的内存 Map `sessionToProjectPath`
- 在数据库层添加 `getSessionByOpencodeId()` 方法，支持通过 ocSessionId 反向查询
- 修改 openCodeService 的 `prompt()`、`abort()`、`subscribeToSession()` 方法，直接从数据库查询获取 projectPath
- 保持 API 接口不变，仅修改内部实现

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- 后端数据库层（db/index.ts）
- 后端 OpenCode 服务层（services/opencode.ts）
