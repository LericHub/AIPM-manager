## ADDED Requirements

### Requirement: AI chat sender displays prompt template actions
The system SHALL render the reusable prompt template toolbar in the AI chat sender area so users can trigger prompt-based actions without manually typing the full template text.

#### Scenario: Prompt toolbar is visible
- **WHEN** the AI chat page is rendered for an active session
- **THEN** the sender area includes the available prompt template actions

### Requirement: Selecting a prompt template builds and sends the corresponding message
The system SHALL build the outgoing message using the selected prompt template and the current input content, then send that combined prompt through the existing chat send flow.

#### Scenario: Send PRD generation from toolbar
- **WHEN** the user selects the PRD generation template with valid input content
- **THEN** the page builds the combined PRD prompt and sends it as the next chat message

### Requirement: Templates that require user input enforce input presence
The system SHALL prevent sending a template action that requires user input when the sender input is empty.

#### Scenario: PRD template without user input
- **WHEN** the user selects the PRD generation template while the sender input is empty
- **THEN** the page does not send a message and instead shows a validation warning

### Requirement: Prompt operations are tracked through the generic operation state
The system SHALL use the shared prompt operation state to remember which template action is in flight so follow-up events can be handled appropriately.

#### Scenario: PRD template sets current operation
- **WHEN** the page sends a PRD generation prompt from the template toolbar
- **THEN** the current operation state is set to `prd_generation` until the resulting flow is handled or cleared

### Requirement: Existing wireframe quick actions migrate to the shared prompt-template flow
The system SHALL preserve wireframe generation and analysis capabilities while routing their prompt construction through the shared prompt-template system.

#### Scenario: Wireframe generation still opens wireframe mode
- **WHEN** the user triggers wireframe generation through the unified prompt-template action flow
- **THEN** the page still sends the wireframe generation prompt and keeps the wireframe preview workflow working as before
