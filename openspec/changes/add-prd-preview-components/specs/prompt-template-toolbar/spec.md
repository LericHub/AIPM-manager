## ADDED Requirements

### Requirement: Prompt template toolbar renders available templates
The system SHALL provide a prompt template toolbar component that renders quick-action controls for prompt templates supplied by the existing prompt template registry.

#### Scenario: Render PRD template action
- **WHEN** the toolbar is rendered with the current prompt template registry
- **THEN** the toolbar includes a visible action for the `prd_generation` template

#### Scenario: Render template label and icon
- **WHEN** a template action is displayed in the toolbar
- **THEN** the action presents the template's configured icon and user-facing name

### Requirement: Template selection is delegated to the parent
The system SHALL notify a parent component when a template action is selected, using the selected template identifier as the callback payload.

#### Scenario: Select prompt template
- **WHEN** the user clicks a template action in the toolbar
- **THEN** the toolbar calls the parent handler with that template's `PromptType` identifier

### Requirement: Toolbar does not own prompt execution state
The toolbar SHALL remain a presentation and selection component and SHALL NOT send chat messages or mutate prompt operation state by itself.

#### Scenario: Toolbar selection stays side-effect free
- **WHEN** the user clicks a template action
- **THEN** the toolbar only reports the selection to the parent and does not directly call message-sending APIs
