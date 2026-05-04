## ADDED Requirements

### Requirement: Project workspace file tree
The system SHALL expose a project-scoped API that returns supported workspace documents as a deterministic file tree rooted at the project's workspace directory.

#### Scenario: List supported workspace documents
- **WHEN** a client requests the file tree for an existing project
- **THEN** the system returns directories and supported `.md` and `.html` files under that project's workspace using stable relative keys

#### Scenario: Sort tree entries
- **WHEN** a workspace directory contains both folders and files
- **THEN** the system returns folders before files and sorts entries of the same kind by name

#### Scenario: Reject missing project tree request
- **WHEN** a client requests the file tree for a project that does not exist
- **THEN** the system responds with a not found error

### Requirement: Workspace file content read
The system SHALL allow clients to read the text content of supported workspace documents by project and relative file path.

#### Scenario: Read Markdown file content
- **WHEN** a client requests content for an existing `.md` file within a project workspace
- **THEN** the system returns the file content as text

#### Scenario: Read HTML file content
- **WHEN** a client requests content for an existing `.html` file within a project workspace
- **THEN** the system returns the file content as text

#### Scenario: Reject unsupported content type
- **WHEN** a client requests content for an unsupported file type
- **THEN** the system rejects the request without reading the file

#### Scenario: Reject unsafe content path
- **WHEN** a client requests content using a path that resolves outside the project workspace
- **THEN** the system rejects the request without accessing the resolved file

### Requirement: Workspace file content save
The system SHALL allow clients to save text content to supported workspace document paths within a project workspace.

#### Scenario: Save Markdown file content
- **WHEN** a client saves text content to a supported `.md` path within an existing project workspace
- **THEN** the system writes the content and reports success

#### Scenario: Create missing parent directories on save
- **WHEN** a client saves content to a supported nested path whose parent directories do not exist
- **THEN** the system creates the required parent directories inside the project workspace before writing the file

#### Scenario: Reject unsafe save path
- **WHEN** a client saves content using a path that resolves outside the project workspace
- **THEN** the system rejects the request without writing a file

### Requirement: Workspace file deletion
The system SHALL allow clients to delete an individual supported file within a project workspace.

#### Scenario: Delete existing workspace document
- **WHEN** a client deletes an existing supported file within a project workspace
- **THEN** the system removes the file and reports success

#### Scenario: Reject unsafe delete path
- **WHEN** a client deletes using a path that resolves outside the project workspace
- **THEN** the system rejects the request without deleting any file

#### Scenario: Reject missing file deletion
- **WHEN** a client deletes a file that does not exist within the project workspace
- **THEN** the system responds with a not found error

### Requirement: Workspace file download
The system SHALL allow clients to download an individual supported file within a project workspace as an attachment response.

#### Scenario: Download workspace document
- **WHEN** a client requests download for an existing supported file within a project workspace
- **THEN** the system streams the file with attachment headers using the file's basename

#### Scenario: Reject unsafe download path
- **WHEN** a client requests download using a path that resolves outside the project workspace
- **THEN** the system rejects the request without streaming any file

### Requirement: Workspace file troubleshooting logs
The system SHALL emit safe troubleshooting logs for workspace file operation failures and security rejections without logging file contents.

#### Scenario: Log failed file operation context
- **WHEN** a workspace file API operation fails
- **THEN** the system logs the operation name, project id, safe relative path when provided, error category, and error details needed for diagnosis

#### Scenario: Avoid logging file content
- **WHEN** a client reads, saves, downloads, or deletes a workspace file
- **THEN** the system does not log file content or saved request body content

#### Scenario: Log unsafe path rejection
- **WHEN** a client submits a path that resolves outside the project workspace
- **THEN** the system logs a security rejection with the operation name and project id without accessing the resolved file
