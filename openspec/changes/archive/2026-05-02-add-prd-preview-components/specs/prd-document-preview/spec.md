## ADDED Requirements

### Requirement: Project document tree loads supported workspace files
The system SHALL provide a project-scoped document tree UI that loads file data from the existing workspace file API and displays supported workspace documents for the active project. The tree SHALL only expose navigable entries for supported `.md` and `.html` documents and the directories needed to reach them.

#### Scenario: Load supported document tree
- **WHEN** the preview component is rendered for a project with Markdown and HTML files in its workspace
- **THEN** the tree shows those documents in a navigable hierarchy based on the `api.files.getTree` response

#### Scenario: Empty workspace tree
- **WHEN** the project has no supported `.md` or `.html` documents
- **THEN** the preview surface shows an empty tree state instead of a broken or blank navigation area

### Requirement: File selection opens the corresponding document
The system SHALL allow users to select a document from the tree and load that file's content into the preview pane using the existing file content API.

#### Scenario: Select Markdown document
- **WHEN** the user selects a `.md` file in the tree
- **THEN** the preview surface requests the file content and displays that document in the Markdown editor area

#### Scenario: Select HTML document
- **WHEN** the user selects a `.html` file in the tree
- **THEN** the preview surface requests the file content and displays that document in the HTML preview area

### Requirement: Markdown documents are editable and saveable
The system SHALL render Markdown files in an editable Markdown surface and SHALL allow users to save modified content back to the workspace through the existing save API.

#### Scenario: Edit Markdown content
- **WHEN** the user changes the content of an opened `.md` file
- **THEN** the preview surface marks the document as having unsaved changes

#### Scenario: Save Markdown content
- **WHEN** the user saves an opened `.md` file after editing
- **THEN** the system writes the updated Markdown content through `api.files.saveContent` and clears the unsaved state on success

### Requirement: HTML documents are preview-only
The system SHALL render `.html` files in a read-only preview surface and SHALL NOT expose editing controls for HTML content in this phase.

#### Scenario: HTML file preview is read-only
- **WHEN** the user opens a `.html` file
- **THEN** the preview surface renders the HTML content without exposing Markdown editing controls or save affordances for modified HTML text

### Requirement: File actions support delete and download
The system SHALL expose delete and download actions for file entries in the document tree.

#### Scenario: Download file from tree
- **WHEN** the user chooses the download action for a supported file
- **THEN** the system triggers the existing file download flow for that document

#### Scenario: Delete file from tree
- **WHEN** the user confirms deletion for a supported file
- **THEN** the system deletes the file through the existing file API and refreshes the tree state

### Requirement: Preview surface handles loading and failure states
The system SHALL show explicit loading, empty, and failure states while fetching tree data or file content so the preview surface remains understandable during API transitions.

#### Scenario: File content load fails
- **WHEN** a selected document cannot be loaded from the file API
- **THEN** the preview surface shows a visible error state instead of stale or misleading content

#### Scenario: Tree reload after delete
- **WHEN** the current tree data is refreshed after a file action
- **THEN** the navigation updates to reflect the latest backend state
