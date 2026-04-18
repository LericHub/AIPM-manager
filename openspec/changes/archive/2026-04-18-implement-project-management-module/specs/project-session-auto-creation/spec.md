## ADDED Requirements

### Requirement: Auto-create first session on project creation
The system SHALL automatically create the first session when a new project is created.

#### Scenario: First session is created with project
- **WHEN** a new project is successfully created
- **THEN** a new session is automatically created for the project
- **THEN** session name is set to "Session 1" (or similar default)
- **THEN** session is saved to database with projectId

---

### Requirement: Auto-open latest session on project entry
The system SHALL automatically open the latest session when user enters a project's chat page.

#### Scenario: Latest session is selected when entering project
- **WHEN** user navigates to a project's chat page
- **THEN** system fetches all sessions for the project
- **THEN** the most recently created session is selected
- **THEN** chat interface loads with that session's messages
- **THEN** session list shows the latest session as active

#### Scenario: Project with no sessions (edge case)
- **WHEN** user navigates to a project with no sessions
- **THEN** system automatically creates a new session
- **THEN** the new session is selected and loaded
