## MODIFIED Requirements

### Requirement: Project document tree loads supported workspace files
The system SHALL provide a project-scoped document tree UI that loads file data from the existing workspace file API and displays the full workspace hierarchy for the active project. The tree SHALL show all directories and files in the workspace, while preview behavior for selected files SHALL be determined separately by file type.

#### Scenario: Load full workspace tree
- **WHEN** the preview component is rendered for a project workspace containing supported and unsupported file types
- **THEN** the tree shows the full navigable hierarchy returned by `api.files.getTree`

#### Scenario: Empty directory remains visible
- **WHEN** the project workspace contains an empty directory
- **THEN** the tree still shows that directory instead of pruning it from the navigation

### Requirement: File selection opens the corresponding document
The system SHALL allow users to select a file from the tree and attempt to load that file's content into the preview pane using the existing file content API when the file type is previewable.

#### Scenario: Select Markdown document
- **WHEN** the user selects a `.md` file in the tree
- **THEN** the preview surface requests the file content and displays that document in the Markdown editor area

#### Scenario: Select HTML document
- **WHEN** the user selects a `.html` file in the tree
- **THEN** the preview surface requests the file content and displays that document in the HTML preview area
