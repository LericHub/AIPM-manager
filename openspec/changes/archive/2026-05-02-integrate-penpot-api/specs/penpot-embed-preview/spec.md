## ADDED Requirements

### Requirement: Chat 页面右侧 iframe 动态加载 Penpot 设计文件
The system SHALL display the project's Penpot design file in the Chat page right panel via an iframe, dynamically constructing the URL from project data.

#### Scenario: iframe 加载项目对应的 Penpot workspace
- **WHEN** user opens a project's chat page and the project has a `penpotFileId`
- **THEN** the right panel iframe `src` is set to `{PENPOT_BASE_URL}/#/workspace?team-id={penpotTeamId}&file-id={penpotFileId}`
- **THEN** the iframe supports full mouse click, drag, zoom, and keyboard interaction
- **THEN** the iframe sandbox attribute includes `allow-same-origin allow-scripts allow-popups allow-forms allow-popups-to-escape-sandbox allow-downloads`

#### Scenario: 项目没有 Penpot 文件时显示占位提示
- **WHEN** user opens a project's chat page and the project has no `penpotFileId`
- **THEN** the right panel displays a placeholder message indicating no design file is available

#### Scenario: 用户未登录 Penpot 时显示 Penpot 登录页
- **WHEN** the user has not logged into Penpot in the current browser
- **THEN** the iframe displays the Penpot login page
- **THEN** the user can log in within the iframe and proceed to the design file
