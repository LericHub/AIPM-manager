## ADDED Requirements

### Requirement: User can create a new project
The system SHALL allow users to create a new project by providing a project name.

#### Scenario: Successful project creation
- **WHEN** user enters a project name and clicks "Create"
- **THEN** system creates a workspace directory at {root_dir}/{project_id}/
- **THEN** system initializes an OpenCode project and obtains opencodeProjectId and description
- **THEN** system creates a Penpot file and obtains penpotFileId
- **THEN** system saves the project to database with all fields
- **THEN** system automatically creates the first session for the project
- **THEN** user is navigated to the project's chat page

#### Scenario: Step failure with retry
- **WHEN** any creation step fails
- **THEN** system automatically retries the step up to 3 times
- **THEN** if all retries fail, system shows an error toast to the user

---

### Requirement: Project data model
The system SHALL store projects with the following fields: id, name, description, workspacePath, opencodeProjectId, penpotFileId, createdAt, updatedAt.

#### Scenario: Project data is stored correctly
- **WHEN** a project is created
- **THEN** all required fields are present in the database record
- **THEN** workspacePath contains the full path to the local workspace directory
- **THEN** opencodeProjectId contains the ID from OpenCode
- **THEN** penpotFileId contains the ID from Penpot

---

### Requirement: Workspace directory creation
The system SHALL create a local workspace directory for each new project.

#### Scenario: Workspace directory is created
- **WHEN** a new project is created
- **THEN** a directory is created at the configured root path
- **THEN** directory name uses the project ID
- **THEN** directory is ready for use by the AI agent
