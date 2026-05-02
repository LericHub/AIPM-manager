## ADDED Requirements

### Requirement: JSON files are previewable
The system SHALL allow `.json` files selected from the workspace tree to be displayed in the right-hand preview pane.

#### Scenario: Open JSON file
- **WHEN** the user selects a `.json` file in the workspace tree
- **THEN** the preview pane loads and displays that JSON file content

### Requirement: JSON preview is read-only
The system SHALL treat `.json` preview as read-only in this phase.

#### Scenario: JSON file does not show save controls
- **WHEN** the user opens a `.json` file in the preview pane
- **THEN** the preview pane does not show editable Markdown controls or save actions for that file

### Requirement: Unsupported file types show a clear unsupported-preview state
The system SHALL show a clear unsupported-preview state when a visible file is selected but its type is not previewable.

#### Scenario: Open unsupported file type
- **WHEN** the user selects a visible file whose extension is not `.md`, `.json`, or `.html`
- **THEN** the preview pane shows an explicit unsupported-preview message instead of appearing blank or broken
