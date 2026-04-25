## MODIFIED Requirements

### Requirement: Auto-open latest session on project entry
The system SHALL automatically open the latest session when user enters a project's chat page. No session list shall be displayed.

#### Scenario: Latest session is selected when entering project
- **WHEN** user navigates to a project's chat page
- **THEN** system fetches all sessions for the project
- **THEN** sessions are sorted by `updatedAt` descending, then `createdAt` descending
- **THEN** the most recently updated session is selected
- **THEN** chat interface loads with that session's messages
- **THEN** no session list UI is displayed

#### Scenario: Project with no sessions (edge case)
- **WHEN** user navigates to a project with no sessions
- **THEN** system automatically creates a new session
- **THEN** the new session is selected and loaded
- **THEN** no session list UI is displayed
