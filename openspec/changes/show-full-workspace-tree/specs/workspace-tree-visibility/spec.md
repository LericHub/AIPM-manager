## ADDED Requirements

### Requirement: Workspace tree shows all directories and files
The system SHALL show the full project workspace tree, including all directories and all files, instead of filtering the tree to only previewable document types.

#### Scenario: Tree includes non-previewable files
- **WHEN** a project workspace contains files beyond `.md` and `.html`
- **THEN** those files still appear in the workspace tree

#### Scenario: Tree includes empty directories
- **WHEN** a project workspace contains an empty directory
- **THEN** that directory still appears in the workspace tree

### Requirement: Workspace tree preserves hierarchical structure
The system SHALL preserve the actual directory hierarchy of the workspace when rendering the tree.

#### Scenario: Nested directories remain visible
- **WHEN** a project workspace contains nested directories with or without previewable files
- **THEN** the tree renders those directories in their actual nested positions

### Requirement: Workspace tree keeps file actions available
The system SHALL continue to expose file-level delete and download actions for visible file entries in the tree.

#### Scenario: Non-previewable file can still be managed
- **WHEN** the user sees a visible file in the tree that is not previewable in the right-hand pane
- **THEN** the file still exposes the configured file actions in the tree
