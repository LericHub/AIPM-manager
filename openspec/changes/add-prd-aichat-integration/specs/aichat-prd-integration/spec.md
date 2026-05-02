## ADDED Requirements

### Requirement: AI chat page supports PRD preview mode
The system SHALL allow the AI chat page to switch its right-hand preview pane into a PRD document mode in addition to the existing wireframe and Penpot modes.

#### Scenario: User selects PRD preview tab
- **WHEN** the user activates the PRD preview tab in the AI chat page
- **THEN** the right-hand preview pane renders the PRD preview component for the active project

### Requirement: Generated PRD files create clickable chat file cards
The system SHALL render generated PRD files as clickable file-card messages in the existing AI chat message timeline.

#### Scenario: File-change event produces a file card
- **WHEN** the AI chat page receives a `file_change` event for a supported PRD document during a conversation
- **THEN** the chat timeline includes a file-card message showing the generated file name and a summary text for that document

### Requirement: Clicking a file card opens the related PRD preview
The system SHALL allow users to click a generated file card and open the related document in PRD preview mode.

#### Scenario: Open generated PRD from chat card
- **WHEN** the user clicks a file-card message for a PRD document
- **THEN** the page switches to PRD preview mode and opens the related document in the preview pane

### Requirement: PRD generation operations auto-open generated files when possible
The system SHALL automatically switch the preview pane to PRD mode when a PRD generation operation completes with a resolvable generated file.

#### Scenario: PRD generation auto-switches preview
- **WHEN** the active prompt operation is PRD generation and a generated PRD file can be resolved from the resulting `file_change` event
- **THEN** the page switches to PRD preview mode and opens that file automatically

### Requirement: File-change handling tolerates incomplete event metadata
The system SHALL handle the current `file_change` payload even when the event does not include a resolved workspace `filePath` or structured summary payload.

#### Scenario: Resolve file path from filename
- **WHEN** a `file_change` event includes a filename but not a workspace file path
- **THEN** the frontend resolves the matching project file path using the existing file-tree API before opening or linking the document
