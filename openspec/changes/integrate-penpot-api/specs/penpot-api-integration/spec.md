## ADDED Requirements

### Requirement: PenpotService 封装 Penpot REST RPC API
The system SHALL provide a `PenpotService` module that encapsulates all Penpot REST RPC API calls, including authentication via Access Token, creating Penpot Project, creating Penpot File, and deleting Penpot Project.

#### Scenario: PenpotService 使用环境变量配置
- **WHEN** the server starts
- **THEN** PenpotService reads `PENPOT_BASE_URL`, `PENPOT_ACCESS_TOKEN`, `PENPOT_TEAM_ID` from environment variables
- **THEN** if any required variable is missing, the system logs a warning but does not block startup

#### Scenario: PenpotService creates a Penpot Project
- **WHEN** `penpotService.createProject(name)` is called
- **THEN** the system sends `POST {PENPOT_BASE_URL}/api/rpc/command/create-project` with `Authorization: Token {PENPOT_ACCESS_TOKEN}` header
- **THEN** the request body contains `{ "teamId": "{PENPOT_TEAM_ID}", "name": "<name>" }`
- **THEN** the system returns the created Penpot project ID

#### Scenario: PenpotService creates a Penpot File
- **WHEN** `penpotService.createFile(projectId, name)` is called
- **THEN** the system sends `POST {PENPOT_BASE_URL}/api/rpc/command/create-file` with `Authorization: Token {PENPOT_ACCESS_TOKEN}` header
- **THEN** the request body contains `{ "projectId": "<projectId>", "name": "<name>" }`
- **THEN** the system returns the created Penpot file ID

#### Scenario: PenpotService deletes a Penpot Project
- **WHEN** `penpotService.deleteProject(projectId)` is called
- **THEN** the system sends `POST {PENPOT_BASE_URL}/api/rpc/command/delete-project` with `Authorization: Token {PENPOT_ACCESS_TOKEN}` header
- **THEN** the request body contains `{ "id": "<projectId>" }`

#### Scenario: PenpotService handles API errors
- **WHEN** any Penpot API call returns a non-2xx status or network error
- **THEN** the system throws an error with a descriptive message including the HTTP status and API method name

---

### Requirement: 项目创建流程集成 Penpot 真实 API
The system SHALL replace the current `createPenpotFile()` stub with real Penpot API calls in the project creation flow.

#### Scenario: 创建项目时调用 Penpot API 创建 Project 和 File
- **WHEN** a user creates a new project
- **THEN** the system calls `penpotService.createProject(projectName)` to create a Penpot Project
- **THEN** the system calls `penpotService.createFile(penpotProjectId, projectName)` to create a Penpot File
- **THEN** the system stores both `penpotProjectId` and `penpotFileId` in the database

#### Scenario: Penpot Project 创建失败则回滚
- **WHEN** `penpotService.createProject()` fails
- **THEN** the system does not create the AIPM project in the database
- **THEN** the system throws an error to be caught by the frontend

#### Scenario: Penpot File 创建失败则回滚 Penpot Project
- **WHEN** `penpotService.createProject()` succeeds but `penpotService.createFile()` fails
- **THEN** the system calls `penpotService.deleteProject(penpotProjectId)` to clean up the created Penpot Project
- **THEN** the system does not create the AIPM project in the database
- **THEN** the system throws an error to be caught by the frontend

#### Scenario: 前端显示创建失败 Toast
- **WHEN** the project creation API returns an error (Penpot or otherwise)
- **THEN** the frontend displays a Toast notification with the error message

---

### Requirement: 项目删除时同步删除 Penpot 资源
The system SHALL delete the corresponding Penpot Project when an AIPM project is deleted.

#### Scenario: 删除项目时调用 Penpot API
- **WHEN** a user deletes an AIPM project that has a `penpotProjectId`
- **THEN** the system calls `penpotService.deleteProject(penpotProjectId)` before removing the database record
- **THEN** if the Penpot deletion fails, the system logs the error but still deletes the AIPM project from the database

#### Scenario: 项目没有 Penpot 关联时不调用 API
- **WHEN** a user deletes an AIPM project that has no `penpotProjectId`
- **THEN** the system skips the Penpot deletion call
