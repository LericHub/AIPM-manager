# API 接口完整测试方案

## 测试目标
按照真实业务流程测试所有接口，记录每个接口的请求参数和响应结果，验证前后端联调完整性。

## 测试环境
- **BFF 服务**: http://localhost:3001
- **OpenCode Server**: http://localhost:4096 (预期)
- **测试输出文件**: `api-test-log.json`

## 完整测试流程

### 第一步：准备工作
1. 确保 BFF 服务运行在 3001 端口
2. 初始化测试日志文件

### 第二步：完整业务流程测试

#### 1. 获取所有项目
```bash
curl -X GET http://localhost:3001/api/projects
```

#### 2. 创建新项目
```bash
curl -X POST http://localhost:3001/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "API Test Project"}'
```

#### 3. 获取指定项目
```bash
curl -X GET http://localhost:3001/api/projects/{projectId}
```

#### 4. 获取项目会话列表
```bash
curl -X GET http://localhost:3001/api/projects/{projectId}/sessions
```

#### 5. 创建新会话
```bash
curl -X POST http://localhost:3001/api/projects/{projectId}/sessions \
  -H "Content-Type: application/json" \
  -d '{"name": "API Test Session"}'
```

#### 6. 获取会话信息
```bash
curl -X GET http://localhost:3001/api/sessions/{sessionId}
```

#### 7. 获取会话消息列表
```bash
curl -X GET http://localhost:3001/api/sessions/{sessionId}/messages
```

#### 8. 发送消息（触发 SDK）
```bash
curl -X POST http://localhost:3001/api/sessions/{sessionId}/messages \
  -H "Content-Type: application/json" \
  -d '{"content": "Hello, please help me with something"}'
```

#### 9. 订阅 SSE 事件流
```bash
curl -N http://localhost:3001/api/sessions/{sessionId}/events
```
(保持连接，监听 content_delta, tool_call, tool_result, status 事件)

#### 10. 中止生成（可选）
```bash
curl -X POST http://localhost:3001/api/sessions/{sessionId}/abort
```

### 第三步：错误场景测试

#### 错误场景 1: 创建项目缺少 name
```bash
curl -X POST http://localhost:3001/api/projects \
  -H "Content-Type: application/json" \
  -d '{}'
```

#### 错误场景 2: 发送空消息
```bash
curl -X POST http://localhost:3001/api/sessions/{sessionId}/messages \
  -H "Content-Type: application/json" \
  -d '{"content": ""}'
```

#### 错误场景 3: 访问不存在的项目
```bash
curl -X GET http://localhost:3001/api/projects/nonexistent-id
```

#### 错误场景 4: 访问不存在的会话
```bash
curl -X GET http://localhost:3001/api/sessions/nonexistent-id
```

## 日志格式
每个接口调用记录包含：
- timestamp: 请求时间戳
- endpoint: 接口地址
- method: HTTP 方法
- request: 请求参数
- response: 响应数据
- status: HTTP 状态码

## 自动化测试脚本

让我们创建一个 TypeScript 测试脚本来自动执行上述流程并记录结果。
