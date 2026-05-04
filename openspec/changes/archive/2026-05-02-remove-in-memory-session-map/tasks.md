## 1. 数据库层

- [x] 1.1 在 db/index.ts 中添加 getSessionByOpencodeId(ocSessionId) 方法

## 2. OpenCodeService 层

- [x] 2.1 移除 openCodeService 中的 sessionToProjectPath Map 声明
- [x] 2.2 修改 createSession() 方法，移除设置 Map 的代码
- [x] 2.3 修改 prompt() 方法，从数据库查询获取 projectPath
- [x] 2.4 修改 abort() 方法，从数据库查询获取 projectPath
- [x] 2.5 修改 subscribeToSession() 方法，从数据库查询获取 projectPath

## 3. 验证

- [x] 3.1 重启后端，验证不报错
- [x] 3.2 创建新会话，发送消息验证正常工作
- [x] 3.3 重启后端，再次发送消息验证仍正常工作
