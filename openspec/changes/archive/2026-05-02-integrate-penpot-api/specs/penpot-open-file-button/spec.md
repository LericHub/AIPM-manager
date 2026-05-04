## ADDED Requirements

### Requirement: Chat 页面提供打开 Penpot 文件的外链按钮
The system SHALL provide a button in the Chat page header that opens the project's Penpot file in a new browser tab.

#### Scenario: 点击按钮打开 Penpot 文件
- **WHEN** user clicks the "Open in Penpot" button in the Chat page header
- **THEN** the system opens `{PENPOT_BASE_URL}/#/workspace?team-id={penpotTeamId}&file-id={penpotFileId}` in a new browser tab

#### Scenario: 项目没有 Penpot 文件时按钮不可用
- **WHEN** the current project has no `penpotFileId`
- **THEN** the "Open in Penpot" button is disabled or hidden

#### Scenario: 按钮位置
- **WHEN** the Chat page is rendered
- **THEN** the "Open in Penpot" button is visible in the header area, near the breadcrumb navigation
