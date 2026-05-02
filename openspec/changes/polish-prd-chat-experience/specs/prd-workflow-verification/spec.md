## ADDED Requirements

### Requirement: PRD workflow verification covers core document browsing and editing
The system SHALL be manually verified for the core PRD document workflow, including file-tree loading, document selection, Markdown editing, save behavior, delete, and download actions.

#### Scenario: Verify document workflow end-to-end
- **WHEN** a tester exercises the PRD preview experience against a project with supported documents
- **THEN** the workflow is checked for file-tree browsing, file opening, Markdown save behavior, delete confirmation, and download actions

### Requirement: PRD workflow verification covers generated file cards and prompt-triggered PRD generation
The system SHALL be manually verified for the generated-file workflow, including file-card rendering, click-to-open behavior, prompt-template-triggered PRD generation, and preview auto-switching.

#### Scenario: Verify generated-file workflow
- **WHEN** a tester triggers PRD generation through the integrated prompt-template flow and receives the resulting generated file
- **THEN** the workflow is checked for file-card visibility, summary display, card click behavior, and PRD preview auto-opening behavior

### Requirement: Existing wireframe workflow remains verified after PRD integration
The system SHALL be manually verified to ensure the pre-existing wireframe generation and analysis actions still work after the PRD integration changes.

#### Scenario: Verify wireframe regression coverage
- **WHEN** a tester runs the existing wireframe generation and analysis flows after PRD integration is implemented
- **THEN** those flows still complete without PRD-related regressions
