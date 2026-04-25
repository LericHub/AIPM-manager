## MODIFIED Requirements

### Requirement: User can create a new project
The system SHALL allow users to create a new project by providing a project name.

#### Scenario: Successful project creation
- **WHEN** user enters a project name and clicks "Create"
- **THEN** system creates a workspace directory at {root_dir}/{project_id}/
- **THEN** system initializes an OpenCode project and obtains opencodeProjectId and description
- **THEN** system creates a Penpot Project via Penpot API and obtains penpotProjectId
- **THEN** system creates a Penpot File via Penpot API and obtains penpotFileId
- **THEN** system saves the project to database with all fields including penpotProjectId and penpotFileId
- **THEN** system automatically creates the first session for the project
- **THEN** user is navigated to the project's chat page

#### Scenario: Penpot creation failure with rollback
- **WHEN** Penpot Project creation fails
- **THEN** system does not save the project to the database
- **THEN** system shows an error toast to the user with the failure reason

- **WHEN** Penpot Project creation succeeds but Penpot File creation fails
- **THEN** system deletes the created Penpot Project via Penpot API
- **THEN** system does not save the project to the database
- **THEN** system shows an error toast to the user with the failure reason

#### Scenario: Step failure with retry
- **WHEN** any non-Penpot creation step fails
- **THEN** system automatically retries the step up to 3 times
- **THEN** if all retries fail, system shows an error toast to the user

---

### Requirement: Project data model
The system SHALL store projects with the following fields: id, name, description, workspacePath, opencodeProjectId, penpotProjectId, penpotFileId, penpotTeamId, createdAt, updatedAt.

#### Scenario: Project data is stored correctly
- **WHEN** a project is created
- **THEN** all required fields are present in the database record
- **THEN** workspacePath contains the full path to the local workspace directory
- **THEN** opencodeProjectId contains the ID from OpenCode
- **THEN** penpotProjectId contains the Penpot Project ID from Penpot API
- **THEN** penpotFileId contains the Penpot File ID from Penpot API
- **THEN** penpotTeamId contains the Penpot Team ID from configuration
